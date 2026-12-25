import { createRequire } from 'node:module';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { _electron as electron, expect, test, type Page } from '@playwright/test';
import { trackPageErrors } from './helpers';

const appRoot = process.cwd();

/** 解析可复用的 Electron 可执行文件；未安装时返回 null 由用例跳过 */
function resolveElectronBinary(): string | null {
  try {
    const binary = createRequire(path.resolve(appRoot, '..', 'electron', 'package.json'))('electron');
    return typeof binary === 'string' && existsSync(binary) ? binary : null;
  } catch {
    return null;
  }
}

/** 读取桌面端 preload 桥接报告的当前数据目录 */
async function bridgeDirectory(page: Page): Promise<string> {
  return page.evaluate(async () => {
    const bridge = (window as unknown as { pixiDesktop?: { storage: { info(): Promise<{ directory: string }> } } }).pixiDesktop;
    return bridge ? (await bridge.storage.info()).directory : '';
  });
}

test.describe('数据存储', () => {
  test('浏览器模式：首页数据存储弹窗展示本地存储说明并支持 Esc 与按钮关闭', async ({ page }) => {
    const errors = trackPageErrors(page);
    await page.goto('/');
    await page.locator('.nav-link-btn', { hasText: '数据存储' }).click();
    const dialog = page.locator('.storage-modal');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.modal-title')).toHaveText('数据存储');
    await expect(dialog.locator('.storage-mode-title strong')).toHaveText('浏览器本地存储（IndexedDB）');
    await expect(dialog.locator('.storage-mode-desc')).toContainText('IndexedDB');
    await expect(dialog.locator('.storage-browser-note')).toContainText('.pixi-data');
    await expect(dialog.locator('.storage-actions')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);

    await page.locator('.nav-link-btn', { hasText: '数据存储' }).click();
    await expect(dialog).toBeVisible();
    await dialog.locator('.modal-foot .btn-primary').click();
    await expect(dialog).toHaveCount(0);

    // 窄屏下顶部导航链接隐藏时，可通过页脚入口打开数据存储弹窗
    await page.setViewportSize({ width: 760, height: 900 });
    await page.locator('.foot-link-btn', { hasText: '数据存储' }).click();
    await expect(dialog).toBeVisible();
    await dialog.locator('.modal-foot .btn-primary').click();
    await expect(dialog).toHaveCount(0);
    await page.setViewportSize({ width: 1440, height: 900 });
    expect(errors).toEqual([]);
  });

  test('桌面端模式：项目写入本地数据目录、统计信息正确并支持更换数据目录', async () => {
    test.setTimeout(150_000);
    const binary = resolveElectronBinary();
    test.skip(!binary, '未找到可复用的 Electron 可执行文件');
    const workspace = mkdtempSync(path.join(os.tmpdir(), 'pixi-storage-e2e-'));
    const dataDir = path.join(workspace, '数据 目录');
    const nextDir = path.join(workspace, '新数据目录');
    const userDataDir = path.join(workspace, 'user-data');
    let electronApp: Awaited<ReturnType<typeof electron.launch>> | null = null;
    try {
      electronApp = await electron.launch({
        executablePath: binary as string,
        args: [appRoot],
        cwd: appRoot,
        env: {
          ...process.env,
          PIXI_ELECTRON_DEV_URL: 'http://127.0.0.1:33090/',
          PIXI_ELECTRON_DATA_DIR: dataDir,
          PIXI_ELECTRON_USER_DATA: userDataDir,
        },
      });
      const page = await electronApp.firstWindow();
      await page.waitForLoadState('domcontentloaded');
      await expect(page.locator('.home-nav')).toBeVisible({ timeout: 30_000 });
      // preload 桥接就绪并指向测试指定的数据目录
      expect(await bridgeDirectory(page)).toBe(dataDir);

      // 桌面端允许应用内弹出窗口（导出打印页、演讲者视图与导出结果新窗口依赖 window.open）
      const popupPromise = electronApp.waitForEvent('window', { timeout: 15_000 });
      const popupOpened = await page.evaluate(() => {
        const popup = window.open('', '_blank', 'width=420,height=320');
        if (!popup) return false;
        popup.document.write('<!doctype html><html><head><title>popup-ok</title></head><body>ok</body></html>');
        popup.document.close();
        return true;
      });
      expect(popupOpened).toBe(true);
      const popup = await popupPromise;
      await popup.waitForLoadState('domcontentloaded').catch(() => undefined);
      await expect(popup).toHaveTitle('popup-ok');
      await popup.close();

      // 打开数据存储弹窗：桌面端文件存储模式
      await page.locator('.nav-link-btn', { hasText: '数据存储' }).click();
      let dialog = page.locator('.storage-modal');
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('.storage-mode-title strong')).toHaveText('桌面端本地文件存储');
      await expect(dialog.locator('.storage-path')).toHaveText(dataDir);
      const statValues = dialog.locator('.storage-stat strong');
      await expect(statValues.nth(0)).toHaveText('0');
      await expect(statValues.nth(1)).toHaveText('0');
      await expect(dialog.locator('.storage-actions .btn', { hasText: '打开目录' })).toBeVisible();
      await expect(dialog.locator('.storage-actions .btn', { hasText: '更换数据目录' })).toBeVisible();
      await dialog.locator('.modal-foot .btn-primary').click();
      await expect(dialog).toHaveCount(0);

      // 新建空白项目：项目 JSON 应写入数据目录的 projects/<id>/project.json
      await page.locator('.home-nav-actions .btn-primary').click();
      await page.waitForURL(/#\/editor\//, { timeout: 20_000 });
      await expect(page.locator('.editor-main')).toBeVisible({ timeout: 30_000 });
      const projectsDir = path.join(dataDir, 'projects');
      let projectId = '';
      let projectName = '';
      await expect
        .poll(
          async () => {
            if (!existsSync(projectsDir)) return '';
            const ids = readdirSync(projectsDir).filter((name) => existsSync(path.join(projectsDir, name, 'project.json')));
            if (ids.length !== 1) return '';
            projectId = ids[0];
            try {
              projectName = JSON.parse(readFileSync(path.join(projectsDir, ids[0], 'project.json'), 'utf8')).name ?? '';
            } catch {
              return '';
            }
            return projectName;
          },
          { timeout: 20_000 },
        )
        .not.toBe('');

      // 保存并返回首页，弹窗统计应显示 1 个项目
      await page.locator('.header-back').click();
      await page.waitForURL((url) => !url.hash.includes('/editor/'), { timeout: 20_000 });
      await expect(page.locator('.home-nav')).toBeVisible();
      await page.locator('.nav-link-btn', { hasText: '数据存储' }).click();
      dialog = page.locator('.storage-modal');
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('.storage-stat strong').nth(0)).toHaveText('1');
      await expect(dialog.locator('.storage-path')).toHaveText(dataDir);
      const changeButton = dialog.locator('.storage-actions .btn', { hasText: '更换数据目录' });

      // 取消选择目录：不迁移、不关闭弹窗且不显示错误
      await electronApp.evaluate(({ dialog: electronDialog }) => {
        electronDialog.showOpenDialog = (async () => ({ canceled: true, filePaths: [] })) as typeof electronDialog.showOpenDialog;
      });
      await changeButton.click();
      await expect(changeButton).toBeEnabled();
      await expect(dialog.locator('.storage-error')).toHaveCount(0);
      await expect(dialog.locator('.storage-path')).toHaveText(dataDir);

      // 选择当前数据目录内部的 projects 子目录：主进程拒绝搬迁并显示错误，原数据保持完整
      await electronApp.evaluate(({ dialog: electronDialog }, target) => {
        electronDialog.showOpenDialog = (async () => ({ canceled: false, filePaths: [target] })) as typeof electronDialog.showOpenDialog;
      }, path.join(dataDir, 'projects'));
      await changeButton.click();
      const errorBox = dialog.locator('.storage-error');
      await expect(errorBox).toBeVisible();
      await expect(errorBox).toContainText('不能选择当前数据目录内部');
      await expect(changeButton).toBeEnabled();
      await expect(dialog.locator('.storage-path')).toHaveText(dataDir);
      expect(existsSync(path.join(projectsDir, projectId, 'project.json'))).toBe(true);

      // 用主进程桩替换目录选择框，点击「更换数据目录」后数据搬迁并重新加载页面
      await electronApp.evaluate(({ dialog: electronDialog }, target) => {
        electronDialog.showOpenDialog = (async () => ({ canceled: false, filePaths: [target] })) as typeof electronDialog.showOpenDialog;
      }, nextDir);
      await Promise.all([
        page.waitForEvent('load', { timeout: 30_000 }),
        changeButton.click(),
      ]);
      await expect(page.locator('.home-nav')).toBeVisible({ timeout: 30_000 });
      await expect.poll(async () => bridgeDirectory(page), { timeout: 20_000 }).toBe(nextDir);
      expect(existsSync(path.join(nextDir, 'projects', projectId, 'project.json'))).toBe(true);
      expect(existsSync(projectsDir)).toBe(false);
      const settingsFile = path.join(userDataDir, 'pixi-data-root.json');
      expect(JSON.parse(readFileSync(settingsFile, 'utf8')).directory).toBe(nextDir);

      // 重新打开弹窗：展示新目录与迁移后的项目数量
      await page.locator('.nav-link-btn', { hasText: '数据存储' }).click();
      dialog = page.locator('.storage-modal');
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('.storage-path')).toHaveText(nextDir);
      await expect(dialog.locator('.storage-stat strong').nth(0)).toHaveText('1');
      await dialog.locator('.modal-foot .btn-primary').click();
      await expect(dialog).toHaveCount(0);
    } finally {
      if (electronApp) {
        await electronApp.close().catch(() => undefined);
      }
      rmSync(workspace, { recursive: true, force: true });
    }
  });
});
