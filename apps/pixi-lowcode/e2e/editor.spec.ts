import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { openTemplateEditor, trackPageErrors } from './helpers';

test.describe('编辑器新增功能', () => {
  test('动画面板：关键帧拖拽、方向键、缓动曲线与时间线片段拖拽', async ({ page }) => {
    const errors = trackPageErrors(page);
    await openTemplateEditor(page);

    // 切到图层面板，选中带入场动画的「标题引导线」
    await page.locator('.panel-tab', { hasText: '图层' }).click();
    await page.locator('.layer-row', { hasText: '标题引导线' }).click();
    await page.locator('.inspector .insp-tab', { hasText: '动画' }).click();
    await expect(page.locator('.anim-panel')).toBeVisible();
    await expect(page.locator('.anim-clip').first()).toBeVisible();
    await page.locator('.anim-clip').first().click();
    await expect(page.locator('.clip-editor')).toBeVisible();

    // 缓动曲线预览随缓动选项变化
    const curve = page.locator('.easing-preview .ec-curve');
    await expect(curve).toBeVisible();
    const pathBefore = await curve.getAttribute('d');
    expect(pathBefore?.startsWith('M')).toBe(true);
    const easingSelect = page.locator('.clip-editor select.select:not(.kf-add-prop)');
    await easingSelect.selectOption('easeOutBounce');
    await expect(page.locator('.easing-preview .easing-curve-name')).toHaveText('弹跳');
    const pathAfter = await curve.getAttribute('d');
    expect(pathAfter).not.toBe(pathBefore);
    await expect(curve).toHaveAttribute('d', /^M/);

    // 关键帧方向键微调
    const markers = page.locator('.kf-marker');
    await expect(markers).toHaveCount(2);
    const second = markers.nth(1);
    const labelBefore = await second.getAttribute('aria-label');
    expect(labelBefore).toContain('时间 1.00');
    await second.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(second).toHaveAttribute('aria-label', /时间 0\.99/);
    await page.keyboard.press('Shift+ArrowLeft');
    await expect(markers.nth(1)).toHaveAttribute('aria-label', /时间 0\.94/);

    // 关键帧拖动
    const markerBox = await markers.nth(1).boundingBox();
    expect(markerBox).not.toBeNull();
    if (!markerBox) return;
    await page.mouse.move(markerBox.x + markerBox.width / 2, markerBox.y + markerBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(markerBox.x - 40, markerBox.y + markerBox.height / 2, { steps: 6 });
    await page.mouse.up();
    await expect(markers.nth(1)).not.toHaveAttribute('aria-label', /时间 0\.94/);
    await expect(markers.nth(1)).toHaveAttribute('aria-pressed', 'true');

    // 点击时间线空白处添加关键帧（避开拖动后的点击抑制窗口）
    await page.waitForTimeout(500);
    const laneBox = await page.locator('.kf-lane').boundingBox();
    expect(laneBox).not.toBeNull();
    if (!laneBox) return;
    await page.locator('.kf-lane').click({ position: { x: laneBox.width * 0.5, y: laneBox.height * 0.5 } });
    await expect(markers).toHaveCount(3);

    // 时间线片段拖动调整延迟与时长
    const row = page.locator('.tl-track-row', { hasText: '标题引导线' });
    await row.scrollIntoViewIfNeeded();
    const chip = row.locator('.clip-chip');
    await expect(chip).toBeVisible();
    const styleBefore = await chip.getAttribute('style');
    const titleBefore = await chip.getAttribute('title');
    const chipBox = await chip.boundingBox();
    expect(chipBox).not.toBeNull();
    if (!chipBox) return;
    await page.mouse.move(chipBox.x + chipBox.width / 2, chipBox.y + chipBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(chipBox.x + chipBox.width / 2 + 60, chipBox.y + chipBox.height / 2, { steps: 8 });
    await page.mouse.up();
    await expect(chip).not.toHaveAttribute('style', styleBefore ?? '');
    const styleAfterMove = await chip.getAttribute('style');
    expect(styleAfterMove).not.toBe(styleBefore);

    const resize = chip.locator('.clip-resize');
    const resizeBox = await resize.boundingBox();
    expect(resizeBox).not.toBeNull();
    if (!resizeBox) return;
    await page.mouse.move(resizeBox.x + resizeBox.width / 2, resizeBox.y + resizeBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(resizeBox.x + resizeBox.width / 2 + 50, resizeBox.y + resizeBox.height / 2, { steps: 8 });
    await page.mouse.up();
    await expect(chip).not.toHaveAttribute('title', titleBefore ?? '');
    const msBefore = Number(/(\d+)ms/.exec(titleBefore ?? '')?.[1] ?? 0);
    const msAfter = Number(/(\d+)ms/.exec((await chip.getAttribute('title')) ?? '')?.[1] ?? 0);
    expect(msAfter).toBeGreaterThan(msBefore);

    expect(errors).toEqual([]);
  });

  test('跨页面复制粘贴保留动画片段', async ({ page }) => {
    const errors = trackPageErrors(page);
    await openTemplateEditor(page);
    await page.locator('.panel-tab', { hasText: '图层' }).click();
    await page.locator('.layer-row', { hasText: '标题引导线' }).click();
    await page.keyboard.press('Control+c');
    await expect(page.locator('.toast-item').last()).toContainText('已复制 1 个节点');

    await page.locator('.panel-tab', { hasText: '页面' }).click();
    await page.locator('.page-card').nth(1).click();
    await expect(page.locator('.page-card').nth(1)).toHaveClass(/is-active/);
    const metaEl = page.locator('.page-card').nth(1).locator('.page-meta > span').first();
    const before = Number.parseInt((await metaEl.textContent()) ?? '0', 10);
    await page.keyboard.press('Control+v');
    await expect(metaEl).toHaveText(`${before + 1} 个元素`);
    await expect(page.locator('.inspector')).toContainText('标题引导线');

    // 粘贴得到的副本保留入场动画片段
    await page.locator('.inspector .insp-tab', { hasText: '动画' }).click();
    await expect(page.locator('.anim-clip')).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test('我的组件：保存、刷新后保留、插入与删除', async ({ page }) => {
    const errors = trackPageErrors(page);
    await openTemplateEditor(page);
    await page.locator('.panel-tab', { hasText: '图层' }).click();
    const layerCountEl = page.locator('.panel-tab', { hasText: '图层' }).locator('em');
    const initialCount = Number((await layerCountEl.textContent()) ?? '0');
    await page.locator('.layer-row', { hasText: '太阳光晕' }).click();

    await page.locator('.rail-btn[title="组件"]').click();
    await expect(page.locator('.tool-flyout')).toBeVisible();
    await expect(page.locator('.comp-save-btn')).toBeEnabled();
    await page.locator('.comp-name-input').fill('封面光晕');
    await page.locator('.comp-save-btn').click();
    await expect(page.locator('.saved-comp-row')).toHaveCount(1);
    await expect(page.locator('.saved-comp-row')).toContainText('封面光晕');
    await expect(page.locator('.toast-item').last()).toContainText('已保存组件');

    // 刷新页面验证组件持久化在本地存储
    await page.reload();
    await expect(page.locator('.editor-main')).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('.stage-host canvas')).toBeVisible({ timeout: 30_000 });
    await page.locator('.panel-tab', { hasText: '图层' }).click();
    await page.locator('.rail-btn[title="组件"]').click();
    await expect(page.locator('.saved-comp-row')).toHaveCount(1);
    await expect(page.locator('.saved-comp-row')).toContainText('封面光晕');

    // 插入组件后图层数量增加
    await page.locator('.saved-comp-insert').click();
    await expect(page.locator('.tool-flyout')).toHaveCount(0);
    await expect(layerCountEl).toHaveText(String(initialCount + 1));
    await expect(page.locator('.toast-item').last()).toContainText('已插入组件「封面光晕」');

    // 删除已保存组件需要二次确认，删除后空状态恢复
    await page.locator('.rail-btn[title="组件"]').click();
    const delBtn = page.locator('.saved-comp-delete');
    await delBtn.click();
    await expect(delBtn).toContainText('确认删除');
    await delBtn.click();
    await expect(page.locator('.saved-comp-row')).toHaveCount(0);
    await expect(page.locator('.saved-comp-empty')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('历史版本与备份：保存、恢复、删除与 JSON 导入导出', async ({ page }, testInfo) => {
    const errors = trackPageErrors(page);
    await openTemplateEditor(page);
    const pageName = page.locator('.page-name').first();

    // 先做一次修改，使手动保存版本与自动基线内容不同
    await pageName.fill('封面初版改版');
    await pageName.press('Enter');
    await expect(page.locator('.save-pill')).toContainText('已保存');

    // 打开历史版本弹窗并手动保存版本
    await page.locator('.btn-history').click();
    const dialog = page.locator('.version-dialog');
    await expect(dialog).toBeVisible();
    await page.locator('.version-label-input').fill('初版快照');
    await dialog.getByRole('button', { name: /立即保存版本/ }).click();
    const snapshotRow = page.locator('.version-row', { hasText: '初版快照' });
    await expect(snapshotRow).toBeVisible({ timeout: 10_000 });
    await expect(page.locator('.toast-item').last()).toContainText('已保存版本「初版快照」');
    await dialog.locator('.modal-foot .btn').click();
    await expect(dialog).toHaveCount(0);

    // 改成新名字后恢复「初版快照」
    await pageName.fill('临时改版');
    await pageName.press('Enter');
    await expect(page.locator('.save-pill')).toContainText('已保存');
    await page.locator('.btn-history').click();
    await expect(dialog).toBeVisible();
    await page.locator('.version-row', { hasText: '初版快照' }).locator('.version-restore-btn').click();
    await expect(dialog).toHaveCount(0, { timeout: 15_000 });
    await expect(pageName).toHaveValue('封面初版改版');
    await expect(page.locator('.save-pill')).toContainText('已保存');
    await expect(page.locator('.toast-item').last()).toContainText('已恢复到「初版快照」版本');

    // 再次打开：应存在恢复前备份，并可二次确认删除
    await page.locator('.btn-history').click();
    await expect(dialog).toBeVisible();
    const backupRow = page.locator('.version-row', { hasText: '恢复前备份' }).first();
    await expect(backupRow).toBeVisible();
    await backupRow.locator('.version-delete-btn').click();
    await expect(backupRow.locator('.btn-danger')).toContainText('确认删除');
    await backupRow.locator('.btn-danger').click();
    await expect(page.locator('.version-row', { hasText: '恢复前备份' })).toHaveCount(0);

    // 导出当前项目 JSON 备份
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 15_000 }),
      dialog.getByRole('button', { name: /导出备份 JSON/ }).click(),
    ]);
    const backupPath = testInfo.outputPath('project-backup.json');
    await download.saveAs(backupPath);
    expect(download.suggestedFilename()).toMatch(/\.json$/);
    const backup = JSON.parse(readFileSync(backupPath, 'utf-8'));
    expect(Array.isArray(backup.pages)).toBe(true);
    expect(backup.pages.length).toBe(11);
    expect(backup.pages[0].name).toBe('封面初版改版');
    await dialog.locator('.modal-foot .btn').click();
    await expect(dialog).toHaveCount(0);

    // 再改一次名字后，用备份文件覆盖恢复
    await pageName.fill('备份后改版');
    await pageName.press('Enter');
    await expect(page.locator('.save-pill')).toContainText('已保存');
    await page.locator('.btn-history').click();
    await expect(dialog).toBeVisible();
    await dialog.locator('input[type="file"]').setInputFiles(backupPath);
    await expect(dialog).toHaveCount(0, { timeout: 15_000 });
    await expect(pageName).toHaveValue('封面初版改版');
    await expect(page.locator('.toast-item').last()).toContainText('已从备份恢复项目');
    await expect(page.locator('.save-pill')).toContainText('已保存');

    expect(errors).toEqual([]);
  });

  test('模板快速改造：草稿取消、封面标题替换、应用撤销与数据导入跳转', async ({ page }) => {
    const errors = trackPageErrors(page);
    await openTemplateEditor(page);
    const projectName = await page.locator('.header-name').inputValue();

    await page.locator('.btn-customize').click();
    const dialog = page.locator('.customize-dialog');
    await expect(dialog).toBeVisible();
    const firstTextarea = page.locator('.customize-textarea').first();
    await expect(firstTextarea).toBeVisible();
    const originalFirst = await firstTextarea.inputValue();
    expect(originalFirst.length).toBeGreaterThan(0);

    // 编辑草稿后取消：先确认放弃修改，取消确认则保留弹窗，确认后关闭且重新打开仍是原文本
    await firstTextarea.fill('临时草稿标题');
    await expect(page.locator('.customize-foot .foot-status')).toContainText('1 处未应用的文字修改');
    page.once('dialog', (confirmDialog) => void confirmDialog.dismiss());
    await dialog.getByRole('button', { name: '取消' }).click();
    await expect(dialog).toBeVisible();
    page.once('dialog', (confirmDialog) => void confirmDialog.accept());
    await dialog.getByRole('button', { name: '取消' }).click();
    await expect(dialog).toHaveCount(0);
    await page.locator('.btn-customize').click();
    await expect(dialog).toBeVisible();
    await expect(page.locator('.customize-textarea').first()).toHaveValue(originalFirst);

    // 用项目名替换封面标题并应用
    await dialog.getByRole('button', { name: /用项目名替换封面标题/ }).click();
    const applyBtn = page.locator('.customize-foot .btn-primary');
    await expect(applyBtn).toBeEnabled();
    await expect(applyBtn).toContainText('应用修改（1 处）');
    await applyBtn.click();
    await expect(dialog).toHaveCount(0);
    await expect(page.locator('.toast-item').last()).toContainText('已更新 1 处文字');

    await page.locator('.btn-customize').click();
    await expect(dialog).toBeVisible();
    const valuesAfterApply = await page.locator('.customize-textarea').evaluateAll((els) => els.map((el) => (el as HTMLTextAreaElement).value));
    expect(valuesAfterApply).toContain(projectName);
    await dialog.getByRole('button', { name: '取消' }).click();
    await expect(dialog).toHaveCount(0);

    // 撤销可整体还原为原封面标题
    await page.locator('button[aria-label="撤销"]').click();
    await page.locator('.btn-customize').click();
    await expect(dialog).toBeVisible();
    const valuesAfterUndo = await page.locator('.customize-textarea').evaluateAll((els) => els.map((el) => (el as HTMLTextAreaElement).value));
    expect(valuesAfterUndo).toContain('光合作用');
    expect(valuesAfterUndo).not.toContain(projectName);
    await dialog.getByRole('button', { name: '取消' }).click();
    await expect(dialog).toHaveCount(0);

    // 图表 / 表格节点可跳转到数据导入弹窗
    await page.locator('.btn-customize').click();
    await expect(dialog).toBeVisible();
    const chartRow = page.locator('.data-row', { hasText: '光照强度与光合速率折线图' });
    await expect(chartRow).toBeVisible();
    await chartRow.locator('.data-import-btn').click();
    await expect(dialog).toHaveCount(0);
    const importDialog = page.locator('.import-modal');
    await expect(importDialog).toBeVisible();
    await expect(importDialog).toContainText('导入数据');
    await importDialog.locator('button[aria-label="关闭"]').click();
    await expect(importDialog).toHaveCount(0);

    expect(errors).toEqual([]);
  });
});
