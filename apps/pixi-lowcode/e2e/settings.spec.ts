/**
 * 步骤 6 编辑器配置端到端用例：项目设置中的游戏化三分区（计分/徽章与路径/节奏反馈/引导角色）可查看与修改撤销，
 * 页面属性中的退出占比、节奏编排、章节过场、本页引导与游戏化钩子可配置，题型答题行为折叠区可编辑，
 * 导出弹窗在启用游戏化时展示只读说明与 4.0MB 上限且不新增导出选项。
 */

import { expect, test, type Page as PlaywrightPage } from '@playwright/test';
import { openTemplateEditor, trackPageErrors } from './helpers';

/** 确保右侧检查器处于页面属性标签（未选中节点时默认即是，选中过节点后需要切回） */
async function openPageProps(page: PlaywrightPage): Promise<void> {
  const tab = page.locator('.inspector .insp-tab', { hasText: '页面属性' });
  if ((await tab.count()) > 0) await tab.first().click();
}

/** 在项目设置弹窗中按字段标签定位输入框并提交新值（失焦提交） */
async function fillSettingsField(page: PlaywrightPage, label: string, value: string): Promise<void> {
  const field = page.locator('.settings-modal .field', { hasText: label }).first();
  await field.scrollIntoViewIfNeeded();
  const input = field.locator('input.num-field, input.text-single, textarea').first();
  await input.fill(value);
  await input.press('Tab');
}

test.describe('编辑器游戏化配置与导出适配', () => {
  test('项目设置：游戏化分区可查看、修改并撤销，徽章/路径/角色可增删', async ({ page }) => {
    const errors = trackPageErrors(page);
    await openTemplateEditor(page);

    await page.locator('.header-settings').click();
    const modal = page.locator('.settings-modal');
    await expect(modal).toBeVisible();

    // 三个新分区与配置检查区域（模板应无告警）
    for (const title of ['游戏化设置', '徽章与学习路径', '节奏与反馈', '引导角色']) {
      await expect(modal.getByText(title, { exact: true }).first()).toBeAttached();
    }
    await expect(modal.locator('.settings-issues')).toHaveCount(0);

    // 计分基础分 100 → 500
    const baseField = modal.locator('.field', { hasText: '单题基础分' }).first();
    await baseField.scrollIntoViewIfNeeded();
    await expect(baseField.locator('input.num-field')).toHaveValue('100');
    await baseField.locator('input.num-field').fill('500');
    await baseField.locator('input.num-field').press('Tab');
    await expect(baseField.locator('input.num-field')).toHaveValue('500');
    await expect(modal.locator('.field', { hasText: '各次答对得分比例' }).first()).toContainText('基础分 500 分');

    // 关闭设置后撤销：再次打开应恢复 100（captureDoc / applyDoc 生效）
    await modal.locator('.modal-foot .btn-primary').click();
    await expect(modal).toHaveCount(0);
    await page.locator('button[aria-label="撤销"]').click();
    await page.locator('.header-settings').click();
    await expect(modal).toBeVisible();
    await expect(modal.locator('.field', { hasText: '单题基础分' }).first().locator('input.num-field')).toHaveValue('100');

    // 徽章：添加一枚（8 → 9）并删除（回到 8）
    const badgeCards = modal.locator('.item-card');
    const badgeCountBefore = await badgeCards.count();
    expect(badgeCountBefore).toBe(8);
    const addBadgeBtn = modal.getByRole('button', { name: '添加徽章' });
    await addBadgeBtn.scrollIntoViewIfNeeded();
    await addBadgeBtn.click();
    await expect(badgeCards).toHaveCount(badgeCountBefore + 1);
    await expect(modal.locator('.cfg-subtitle', { hasText: '徽章（' })).toContainText('9 / 10');
    await badgeCards.last().locator('.item-remove').click();
    await expect(badgeCards).toHaveCount(badgeCountBefore);
    await expect(modal.locator('.cfg-subtitle', { hasText: '徽章（' })).toContainText('8 / 10');

    // 徽章名称修改与条件参数联动
    await badgeCards.first().locator('input.text-single').first().fill('新徽章名');
    await expect(badgeCards.first().locator('.field-label', { hasText: '名称' })).toContainText('4/8');
    await badgeCards.first().locator('.item-remove').click();
    await expect(badgeCards).toHaveCount(badgeCountBefore - 1);

    // 学习路径：添加节点（7 → 8 会提示超 7 但允许编辑? 此处先删除一个再添加，保持 7 个）
    const pathRows = modal.locator('.path-row');
    await pathRows.first().scrollIntoViewIfNeeded();
    const pathCountBefore = await pathRows.count();
    expect(pathCountBefore).toBe(7);
    const addPathBtn = modal.getByRole('button', { name: '添加节点' });
    await expect(addPathBtn).toBeDisabled();
    await pathRows.last().locator('.item-remove').click();
    await expect(pathRows).toHaveCount(pathCountBefore - 1);
    await addPathBtn.click();
    await expect(pathRows).toHaveCount(pathCountBefore);
    await expect(pathRows.last().locator('input.text-single')).toHaveValue('节点7');

    // 引导角色：添加一个额外角色并删除
    const charCards = modal.locator('.char-card');
    const addCharBtn = modal.getByRole('button', { name: '添加角色' });
    await addCharBtn.scrollIntoViewIfNeeded();
    await addCharBtn.click();
    await expect(charCards).toHaveCount(1);
    await expect(charCards.first().locator('input.text-single').first()).toHaveValue('角色1');
    await charCards.first().locator('.char-remove').click();
    await expect(charCards).toHaveCount(0);

    // 节奏与反馈分区包含主题、HUD 目标卡与结算四幕
    await modal.getByText('开场目标卡', { exact: true }).first().scrollIntoViewIfNeeded();
    await expect(modal.locator('.cfg-subtitle', { hasText: '结算页' }).first()).toBeAttached();
    await expect(modal.locator('.readonly-card').first()).toContainText('节奏编排默认值');

    await modal.locator('.modal-foot .btn-primary').click();
    await expect(modal).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('页面属性：退出占比、节奏编排、章节过场、本页引导与游戏化钩子可编辑并撤销', async ({ page }) => {
    const errors = trackPageErrors(page);
    await openTemplateEditor(page);

    // 封面页（生物封面）：节奏编排摘要与未启用切换
    await openPageProps(page);
    const beatFields = page.locator('.beat-fields');
    await beatFields.scrollIntoViewIfNeeded();
    await expect(beatFields).toBeVisible();
    await expect(beatFields.locator('.beat-summary strong')).toContainText('首屏 500ms');
    await expect(beatFields.locator('.beat-summary strong')).toContainText('预算 800ms 内');
    await expect(beatFields.locator('.hero-chip').first()).toBeVisible();

    // 关闭节奏编排后显示提示；撤销恢复
    const beatSwitch = beatFields.locator('button[role="switch"][aria-label="启用节奏编排"]');
    await beatSwitch.click();
    await expect(beatFields).toContainText('未启用节奏编排');
    await page.locator('button[aria-label="撤销"]').click();
    await expect(beatFields.locator('.beat-summary strong')).toContainText('首屏 500ms');

    // 退出占比：封面淡入淡出语义默认 35%，修改为 30% 后撤销
    const exitField = page.locator('.inspector .field', { hasText: '退出占比' }).first();
    await exitField.scrollIntoViewIfNeeded();
    await expect(exitField.locator('em')).toHaveText('35%');
    await expect(exitField.locator('input.num-field')).toHaveValue('35');
    await exitField.locator('input.num-field').fill('30');
    await exitField.locator('input.num-field').press('Tab');
    await expect(exitField.locator('em')).toHaveText('30%');
    await page.locator('button[aria-label="撤销"]').click();
    await expect(exitField.locator('em')).toHaveText('35%');

    // 切换过渡类型为「缩放」：时长自动带入 380ms、缓动带入 easeOutCubic；撤销恢复
    const transField = page.locator('.inspector .field', { hasText: '进入本页的过渡效果' }).first();
    await transField.scrollIntoViewIfNeeded();
    await transField.locator('select').selectOption('zoom');
    const durationField = page.locator('.inspector .field', { hasText: '过渡时长' }).first();
    const easingField = page.locator('.inspector .field', { hasText: '缓动曲线' }).first();
    await expect(durationField.locator('input.num-field')).toHaveValue('380');
    await expect(easingField.locator('select')).toHaveValue('easeOutCubic');
    await page.locator('button[aria-label="撤销"]').click();
    await expect(transField.locator('select')).toHaveValue('fade');
    await expect(durationField.locator('input.num-field')).toHaveValue('260');

    // 切到第 2 页（章节过场）：章节卡字段与删除过渡类型后的隐藏/撤销恢复
    await page.locator('.panel-tab', { hasText: '页面' }).click();
    await page.locator('.page-card').nth(1).click();
    await openPageProps(page);
    const chapterFields = page.locator('.chapter-fields');
    await chapterFields.scrollIntoViewIfNeeded();
    await expect(chapterFields).toBeVisible();
    await expect(chapterFields.locator('.field', { hasText: '章节序号' }).locator('input')).toHaveValue('01');
    await expect(chapterFields.locator('.field', { hasText: '总章节数' }).locator('input')).toHaveValue('07');
    await expect(chapterFields.locator('.field', { hasText: '章节标题' }).locator('input')).toHaveValue('入职简报');
    await expect(chapterFields.locator('.field', { hasText: '副标题' }).locator('input')).toHaveValue('明确任务与能量工厂总览');
    await page.locator('.inspector .field', { hasText: '进入本页的过渡效果' }).first().locator('select').selectOption('fade');
    await expect(chapterFields).toHaveCount(0);
    await page.locator('button[aria-label="撤销"]').click();
    await expect(chapterFields).toBeVisible();

    // 本页引导：启用、添加步骤、文本计数与删除
    const guideFields = page.locator('.guide-fields');
    await guideFields.scrollIntoViewIfNeeded();
    await guideFields.locator('button[role="switch"][aria-label="启用本页引导"]').click();
    await expect(guideFields).toContainText('引导步骤（0 / 8）');
    await guideFields.getByRole('button', { name: '+ 添加步骤' }).click();
    const stepCards = guideFields.locator('.guide-step');
    await expect(stepCards).toHaveCount(1);
    const stepText = stepCards.first().locator('textarea');
    await stepText.fill('点击开始按钮观察变化');
    await expect(stepCards.first().locator('.field-label', { hasText: '引导文案' })).toContainText('10/54');
    await stepCards.first().locator('select').first().selectOption('afterMs');
    await expect(stepCards.first().locator('.guide-trigger-row input.num-field')).toBeVisible();
    await stepCards.first().locator('.guide-step-remove').click();
    await expect(stepCards).toHaveCount(0);

    // 游戏化钩子：添加后可配置事件与动作列表，删除后清空
    const hooks = page.locator('.game-hooks');
    await hooks.scrollIntoViewIfNeeded();
    await hooks.getByRole('button', { name: '+ 添加钩子' }).click();
    const hookCards = hooks.locator('.hook-card');
    await expect(hookCards).toHaveCount(1);
    await expect(hookCards.first().locator('.hook-actions-title')).toContainText('动作（按顺序执行）');
    await expect(hookCards.first().locator('select').first().locator('option')).toHaveText(['答对后', '答错后', '升级时', '结算时', '路径完成时']);
    await hookCards.first().locator('.hook-remove').click();
    await expect(hookCards).toHaveCount(0);

    // 题型答题行为折叠区：查看摘要、调整尝试次数、删除提示并撤销
    await page.locator('.page-card').nth(6).click();
    await page.locator('.panel-tab', { hasText: '图层' }).click();
    await page.locator('.layer-row', { hasText: '限制因素追问小测' }).click();
    const behavior = page.locator('.quiz-behavior');
    await behavior.scrollIntoViewIfNeeded();
    await expect(behavior).toBeVisible();
    await expect(behavior.locator('.behavior-summary')).toHaveText('3 次尝试 · 3 条提示 · 计分');
    await behavior.locator('.behavior-toggle').click();
    await expect(behavior.locator('.hint-item')).toHaveCount(3);
    await expect(behavior.getByRole('button', { name: '+ 添加提示' })).toBeDisabled();
    const attemptsField = behavior.locator('.field', { hasText: '尝试次数' }).first();
    await attemptsField.locator('input.num-field').fill('2');
    await attemptsField.locator('input.num-field').press('Tab');
    await expect(behavior.locator('.behavior-summary')).toHaveText('2 次尝试 · 3 条提示 · 计分');
    await behavior.locator('.hint-remove').first().click();
    await expect(behavior.locator('.hint-item')).toHaveCount(2);
    await expect(behavior.locator('.behavior-summary')).toHaveText('2 次尝试 · 2 条提示 · 计分');
    await page.locator('button[aria-label="撤销"]').click();
    await expect(behavior.locator('.hint-item')).toHaveCount(3);
    await expect(behavior.locator('.behavior-summary')).toHaveText('2 次尝试 · 3 条提示 · 计分');

    expect(errors).toEqual([]);
  });

  test('导出弹窗：启用游戏化时显示只读说明与 4.0MB 上限，不新增导出选项', async ({ page }) => {
    const errors = trackPageErrors(page);
    await openTemplateEditor(page);
    await page.locator('.header-export').click();
    const modal = page.locator('.export-modal');
    await expect(modal).toBeVisible();
    await expect(page.locator('.export-frame')).toBeVisible({ timeout: 60_000 });

    const gameNote = modal.locator('.export-game-note');
    await expect(gameNote).toBeVisible();
    await expect(gameNote).toContainText('已启用游戏化');
    await expect(gameNote).toContainText('声音由运行时实时合成，不占素材体积');
    await expect(gameNote).toContainText('HUD、结算、章节卡与引导样式');
    await expect(gameNote).toContainText('4.0 MB');
    await expect(gameNote.locator('em')).toHaveCount(0);

    const limitNote = modal.locator('.export-limit-note');
    await expect(limitNote).toBeVisible();
    await expect(limitNote).toContainText('单文件上限');
    await expect(limitNote).toContainText('4.0 MB');

    // 导出选项保持原有 5 项（显示控制条 / 键盘操作 / 进度条 / 循环翻页 / 包含备注）
    await expect(modal.locator('.export-toggle')).toHaveCount(5);

    await modal.locator('.modal-foot .btn', { hasText: '关闭' }).click();
    await expect(modal).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});
