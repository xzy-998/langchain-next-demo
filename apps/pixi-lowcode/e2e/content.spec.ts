import { expect, test } from '@playwright/test';
import { expandControls, openTemplateEditor, trackPageErrors } from './helpers';

test.describe('模板库、帮助中心与新版内容', () => {
  test('首页模板筛选、关键词搜索与模板详情预览', async ({ page }) => {
    const errors = trackPageErrors(page);
    await page.goto('/');
    await expect(page.locator('.tpl-card').first()).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('.tpl-card')).toHaveCount(33);

    // 分类筛选：教学课件 21 套
    await page.getByRole('group', { name: '按分类筛选模板' }).getByRole('button', { name: '教学课件' }).click();
    await expect(page.locator('.tpl-card')).toHaveCount(21);
    await expect(page.locator('.filter-result-row')).toContainText('筛选结果：21 套模板');

    // 学段筛选：小学只有分数模板
    await page.getByRole('group', { name: '按学段筛选模板' }).getByRole('button', { name: '小学' }).click();
    await expect(page.locator('.tpl-card')).toHaveCount(1);
    await expect(page.locator('.tpl-card')).toContainText('分数的初步认识');

    // 清空筛选后用关键词搜索
    await page.locator('.filter-result-row').getByRole('button', { name: '清空筛选' }).click();
    await expect(page.locator('.tpl-card')).toHaveCount(33);
    await page.locator('.template-search input').fill('Python');
    await expect(page.locator('.tpl-card')).toHaveCount(1);
    await expect(page.locator('.tpl-card')).toContainText('Python 入门：条件与循环');

    // 无结果空状态
    await page.locator('.template-search input').fill('不存在的模板关键词');
    await expect(page.locator('.template-empty')).toBeVisible();
    await page.locator('.template-empty').getByRole('button', { name: '清空筛选' }).click();
    await expect(page.locator('.tpl-card')).toHaveCount(33);

    // 打开模板详情：逐页缩略图与统计
    const card = page.locator('.tpl-card', { hasText: '光合作用：把阳光变成养分' }).first();
    await card.locator('.tpl-detail-btn').click();
    const modal = page.locator('.tpl-detail-modal');
    await expect(modal).toBeVisible();
    await expect(modal.locator('.tpl-thumb-btn')).toHaveCount(30, { timeout: 30_000 });
    await expect(modal.locator('.tpl-stat')).toHaveCount(6);
    await expect(modal.locator('.tpl-type-chips .tpl-type-chip').first()).toBeVisible();
    const firstName = (await modal.locator('.tpl-detail-page-name strong').textContent())?.trim();
    await modal.locator('.tpl-thumb-btn').nth(2).click();
    await expect(modal.locator('.tpl-detail-page-name strong')).not.toHaveText(firstName ?? '');
    await expect(modal.locator('.tpl-detail-page-name em')).toContainText('第 3 / 30 页');
    await modal.getByRole('button', { name: '关闭模板详情' }).click();
    await expect(modal).toHaveCount(0);

    expect(errors).toEqual([]);
  });

  test('模板试看：点击封面直接播放真实运行时，详情弹窗可试看并可直达编辑器', async ({ page }) => {
    const errors = trackPageErrors(page);
    await page.goto('/');
    await expect(page.locator('.tpl-card').first()).toBeVisible({ timeout: 20_000 });
    const card = page.locator('.tpl-card', { hasText: '光合作用：把阳光变成养分' }).first();
    const preview = page.locator('.preview-modal');

    // 点击模板封面直接装载与导出 HTML 一致的播放运行时，无需先创建项目
    await card.locator('.tpl-cover').click();
    await expect(preview).toBeVisible({ timeout: 20_000 });
    await expect(preview.locator('.preview-chrome-left strong')).toContainText('模板试看 · 光合作用');
    await expect(preview.locator('.preview-host .plc-root')).toBeVisible({ timeout: 30_000 });
    await expect(preview.locator('.preview-state')).toHaveCount(0, { timeout: 30_000 });
    await expect(preview.locator('.preview-host .plc-stage > canvas:not(.plc-annot-canvas)')).toBeVisible({ timeout: 30_000 });
    await expect(preview.locator('.preview-page')).toContainText('1 / 30');
    await page.waitForTimeout(500);
    // 真实翻页：展开控制条并点击下一页
    await expandControls(page, '.preview-host');
    await preview.locator('.plc-next').click();
    await expect(preview.locator('.plc-page-btn')).toHaveText(/2 \/ 30/, { timeout: 8000 });
    await expect(preview.locator('.preview-page')).toContainText('2 / 30');
    await expect(preview.locator('.preview-action')).toHaveText(/使用此模板/);
    await preview.locator('.preview-close').click();
    await expect(preview).toHaveCount(0);

    // 模板详情弹窗内点击「运行试看」：关闭详情并打开运行时试看
    await card.locator('.tpl-detail-btn').click();
    const modal = page.locator('.tpl-detail-modal');
    await expect(modal).toBeVisible();
    await expect(modal.locator('.tpl-thumb-btn')).toHaveCount(30, { timeout: 30_000 });
    await modal.getByRole('button', { name: '运行试看' }).click();
    await expect(modal).toHaveCount(0);
    await expect(preview).toBeVisible({ timeout: 20_000 });
    await expect(preview.locator('.preview-host .plc-root')).toBeVisible({ timeout: 30_000 });
    await expect(preview.locator('.preview-state')).toHaveCount(0, { timeout: 30_000 });
    // 顶栏「使用此模板」可从试看直达编辑器
    await preview.locator('.preview-action').click();
    await page.waitForURL(/#\/editor\//, { timeout: 20_000 });
    await expect(page.locator('.editor-main')).toBeVisible({ timeout: 30_000 });
    await expect(preview).toHaveCount(0);

    expect(errors).toEqual([]);
  });

  test('应用内帮助中心：首页与编辑器入口、主题切换与关闭', async ({ page }) => {
    const errors = trackPageErrors(page);
    await page.goto('/');
    await expect(page.locator('.tpl-card').first()).toBeVisible({ timeout: 20_000 });
    await page.locator('.nav-link-btn', { hasText: '使用帮助' }).click();
    const help = page.locator('.help-modal');
    await expect(help).toBeVisible();
    await expect(help).toContainText('三步完成一份可离线播放的互动演示');
    await help.locator('.help-nav-item', { hasText: '常见问题' }).click();
    await expect(help.locator('.help-faq').first()).toContainText('项目和数据保存在哪里');
    await help.locator('.btn', { hasText: '知道了' }).click();
    await expect(help).toHaveCount(0);

    await openTemplateEditor(page);
    await page.locator('.btn-help').click();
    await expect(page.locator('.help-modal')).toBeVisible();
    await page.locator('.help-modal .help-nav-item', { hasText: '编辑技巧' }).click();
    await expect(page.locator('.help-modal')).toContainText('模板快速改造');
    await page.keyboard.press('Escape');
    await expect(page.locator('.help-modal')).toHaveCount(0);

    expect(errors).toEqual([]);
  });

  test('我的组件面板展示内置示例组件并可一键插入', async ({ page }) => {
    const errors = trackPageErrors(page);
    await openTemplateEditor(page);
    await page.locator('.panel-tab', { hasText: '图层' }).click();
    const layerCountEl = page.locator('.panel-tab', { hasText: '图层' }).locator('em');
    const initialCount = Number((await layerCountEl.textContent()) ?? '0');

    await page.locator('.rail-btn[title="组件"]').click();
    await expect(page.locator('.tool-flyout')).toBeVisible();
    await expect(page.locator('.builtin-comp-row')).toHaveCount(5);
    await expect(page.locator('.builtin-comp-row').first()).toContainText('数据指标卡');
    await page.locator('.builtin-comp-row').first().locator('.builtin-comp-insert').click();
    await expect(page.locator('.tool-flyout')).toHaveCount(0);
    await expect(page.locator('.toast-item').last()).toContainText('已插入示例组件「数据指标卡」');
    // 数据指标卡包含 7 个顶层节点
    await expect(layerCountEl).toHaveText(String(initialCount + 7));

    expect(errors).toEqual([]);
  });

  test('页面版式弹窗展示 16 种内置版式并可新建金句引用页', async ({ page }) => {
    const errors = trackPageErrors(page);
    await openTemplateEditor(page);
    const pageCountEl = page.locator('.panel-tab', { hasText: '页面' }).locator('em');
    const before = Number((await pageCountEl.textContent()) ?? '0');
    await page.locator('.page-layout-btn').click();
    const picker = page.locator('.layout-picker-card');
    await expect(picker).toBeVisible();
    await expect(picker.locator('.layout-card')).toHaveCount(16);
    await expect(picker.locator('.layout-card', { hasText: '金句引用' })).toBeVisible();
    await expect(picker.locator('.layout-card', { hasText: '现场投票' })).toBeVisible();
    await picker.locator('.layout-card', { hasText: '金句引用' }).click();
    await expect(picker).toHaveCount(0);
    await expect(pageCountEl).toHaveText(String(before + 1));

    expect(errors).toEqual([]);
  });
});
