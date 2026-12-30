/**
 * 模板内容基建与页面扩展测试：覆盖内嵌素材工厂（SVG / WAV）、结构化讲稿、
 * 16 套页面版式与内置示例组件的结构与交互引用。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { svgAsset, chimeAsset, chimeDataUrl, utf8ToBase64, type ChimeVariant } from '@/templates/assets';
import { makeProject, page, richNotes, richNotesText, t } from '@/templates/helpers';
import { PAGE_LAYOUTS, createLayoutNodes, getPageLayoutMeta } from '@/lib/pageTemplates';
import { findBuiltinComponentPreset, getBuiltinComponentPresets } from '@/lib/componentPresets';
import { instantiateComponentTemplate } from '@/lib/componentSnippets';
import { normalizeProject } from '@/shared/validation';
import { createProject } from '@/shared/defaults';
import type { NodeType, SceneNode } from '@/shared/types';

function flatten(nodes: SceneNode[]): SceneNode[] {
  const result: SceneNode[] = [];
  for (const node of nodes) {
    result.push(node);
    if (node.type === 'group') result.push(...flatten(node.children));
  }
  return result;
}

test('utf8ToBase64 正确编码中文与标点', () => {
  const text = '酸碱中和 · 中和反应 100%';
  const base64 = utf8ToBase64(text);
  const bytes = Uint8Array.from(atob(base64), (ch) => ch.charCodeAt(0));
  assert.equal(new TextDecoder().decode(bytes), text);
});

test('svgAsset 生成合法的内嵌 SVG 图片素材并解析尺寸', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#fff"/><text x="20" y="40">中文标题</text></svg>';
  const asset = svgAsset({ id: 'demo-svg', name: '示意图.svg', svg });
  assert.equal(asset.id, 'demo-svg');
  assert.equal(asset.kind, 'image');
  assert.equal(asset.mime, 'image/svg+xml');
  assert.equal(asset.width, 640);
  assert.equal(asset.height, 360);
  assert.ok(asset.dataUrl.startsWith('data:image/svg+xml;base64,'));
  const decoded = new TextDecoder().decode(Uint8Array.from(atob(asset.dataUrl.split(',')[1]), (ch) => ch.charCodeAt(0)));
  assert.equal(decoded, svg);
  assert.ok((asset.size ?? 0) > 0);

  const custom = svgAsset({ id: 'demo-svg-2', name: '自定义.svg', svg: '<svg viewBox="0 0 10 10"></svg>', width: 800, height: 450 });
  assert.equal(custom.width, 800);
  assert.equal(custom.height, 450);
});

test('chimeAsset 为各变体生成可播放的内嵌 WAV 提示音', () => {
  const variants: ChimeVariant[] = ['chime', 'success', 'alert', 'click', 'sparkle', 'gong'];
  const urls = new Set<string>();
  for (const variant of variants) {
    const asset = chimeAsset({ id: `sfx-${variant}`, name: `提示音-${variant}.wav`, variant });
    assert.equal(asset.kind, 'audio');
    assert.equal(asset.mime, 'audio/wav');
    assert.ok(asset.dataUrl.startsWith('data:audio/wav;base64,'));
    const raw = atob(asset.dataUrl.split(',')[1]);
    assert.equal(raw.slice(0, 4), 'RIFF');
    assert.equal(raw.slice(8, 12), 'WAVE');
    assert.equal(raw.slice(36, 40), 'data');
    assert.ok(raw.length > 3000, `${variant} 提示音过短`);
    assert.equal(asset.size, raw.length);
    urls.add(asset.dataUrl);
    // 同一变体重复生成应保持完全一致，便于测试与缓存
    assert.equal(chimeDataUrl(variant), asset.dataUrl);
  }
  assert.equal(urls.size, variants.length, '不同变体的提示音应有区分');
});

test('richNotes 输出时间标签、讲解要点与问答结构', () => {
  const text = richNotesText({
    minutes: 3,
    script: '先请学生观察实验现象，再归纳结论。',
    goal: '理解中和反应的微观本质',
    points: ['H⁺ 与 OH⁻ 结合生成水', '反应放热', '溶液酸碱性发生变化'],
    question: '为什么酚酞会褪色？',
    answer: '溶液由碱性变为中性或酸性。',
    operation: '点击「开始滴定」按钮。',
    transition: '接下来看生活应用。',
  });
  assert.ok(text.startsWith('【约 3 分钟】先请学生观察实验现象'));
  assert.ok(text.includes('【本页目标】理解中和反应的微观本质'));
  assert.ok(text.includes('【讲解要点】\n1. H⁺ 与 OH⁻ 结合生成水\n2. 反应放热\n3. 溶液酸碱性发生变化'));
  assert.ok(text.includes('【互动提问】为什么酚酞会褪色？\n【参考答案】溶液由碱性变为中性或酸性。'));
  assert.ok(text.includes('【操作提示】点击「开始滴定」按钮。'));
  assert.ok(text.includes('【衔接过渡】接下来看生活应用。'));

  const opening = richNotesText({ minutes: 1, opening: true, script: '欢迎来到课堂。' });
  assert.ok(opening.startsWith('【开场约 1 分钟】欢迎来到课堂。'));
  assert.ok(!opening.includes('【本页目标】'));
});

test('richNotes 写入页面备注并保留分钟数可解析格式', () => {
  const pg = page('p-notes', '讲稿页');
  richNotes(pg, { minutes: 4, script: '正文', goal: '目标', points: ['要点一'], question: '问题', answer: '答案' });
  assert.ok(pg.notes.startsWith('【约 4 分钟】正文'));
  const match = pg.notes.match(/【(?:开场)?约\s*(\d+(?:\.\d+)?)\s*分钟/);
  assert.equal(Number(match?.[1]), 4);
});

test('makeProject 支持传入素材并复制数组避免外部修改', () => {
  const assets = [chimeAsset({ id: 'sfx', name: '提示音.wav', variant: 'success' })];
  const project = makeProject({
    name: '素材测试',
    description: '测试素材写入',
    templateId: 'asset-test',
    pages: [page('asset-p1', '第一页')],
    assets,
  });
  assert.equal(project.assets.length, 1);
  assert.equal(project.assets[0], assets[0]);
  assets.pop();
  assert.equal(project.assets.length, 1);
  const projectWithoutAssets = makeProject({ name: '无素材', description: '', templateId: 'x', pages: [page('x1', '页')] });
  assert.deepEqual(projectWithoutAssets.assets, []);
});

test('内置页面版式扩充至 19 套且节点不越界、首段入场为 delay', () => {
  assert.equal(PAGE_LAYOUTS.length, 19);
  const ids = new Set(PAGE_LAYOUTS.map((item) => item.id));
  for (const id of ['case', 'quote', 'activity', 'poll', 'speaker', 'divider', 'sources', 'discussion', 'poe', 'votePair', 'exitTicket']) {
    assert.ok(ids.has(id), `缺少新版式 ${id}`);
    assert.ok(getPageLayoutMeta(id), `getPageLayoutMeta(${id}) 返回空`);
  }
  for (const layout of PAGE_LAYOUTS) {
    for (const canvas of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }]) {
      const nodes = createLayoutNodes(layout.id, canvas);
      assert.ok(nodes.length > 0, `${layout.id} 未生成节点`);
      for (const node of flatten(nodes)) {
        const where = `${layout.id}/${canvas.width}x${canvas.height}/${node.name}`;
        assert.ok(node.x >= 0 && node.y >= 0, `${where} 坐标越界`);
        assert.ok(node.x + node.width <= canvas.width + 1, `${where} 右边界越界`);
        assert.ok(node.y + node.height <= canvas.height + 1, `${where} 下边界越界`);
        assert.ok(node.width > 0 && node.height > 0, `${where} 尺寸非法`);
      }
      const enterClips = flatten(nodes).flatMap((node) => node.animations.filter((clip) => clip.trigger === 'enter').map((clip) => ({ node, clip })));
      assert.ok(enterClips.length > 0, `${layout.id} 缺少入场动画`);
      assert.equal(enterClips[0].clip.startMode, 'delay', `${layout.id} 首个入场动画应为 delay`);
    }
  }
  assert.deepEqual(createLayoutNodes('unknown-layout', { width: 1920, height: 1080 }), []);
});

test('新版式节点经 normalizeProject 规范化后数量不变', () => {
  for (const id of ['case', 'quote', 'activity', 'poll', 'speaker', 'divider', 'sources', 'discussion']) {
    const project = createProject('版式测试');
    const pg = project.pages[0];
    pg.nodes = createLayoutNodes(id, project.canvas);
    const normalized = normalizeProject(project);
    assert.equal(normalized.pages[0].nodes.length, pg.nodes.length, `${id} 规范化后节点数变化`);
  }
});

test('内置示例组件包含 5 个可直接插入的组合并重映射交互引用', () => {
  const presets = getBuiltinComponentPresets();
  assert.equal(presets.length, 5);
  assert.equal(new Set(presets.map((item) => item.id)).size, 5);
  assert.ok(presets.some((item) => item.name === '数据指标卡'));
  assert.ok(presets.some((item) => item.name === '图文信息卡'));
  assert.ok(presets.some((item) => item.name === '四步流程条'));
  assert.ok(findBuiltinComponentPreset('builtin-quote-card')?.name === '金句引用卡');
  assert.equal(findBuiltinComponentPreset('missing-preset'), undefined);

  for (const preset of presets) {
    assert.ok(preset.nodes.length >= 5, `${preset.name} 节点过少`);
    assert.ok(preset.width > 0 && preset.height > 0);
    assert.ok(preset.description.length > 4);
    for (const node of flatten(preset.nodes)) {
      assert.ok(node.x >= 0 && node.y >= 0, `${preset.name}/${node.name} 坐标应相对包围盒非负`);
      assert.ok(node.x + node.width <= preset.width + 1, `${preset.name}/${node.name} 超出组件宽度`);
      assert.ok(node.y + node.height <= preset.height + 1, `${preset.name}/${node.name} 超出组件高度`);
    }
    // 实例化后节点 ID 全部更新且圈内交互引用仍然可解析
    const clones = instantiateComponentTemplate(preset, { x: 600, y: 400 });
    assert.equal(clones.length, preset.nodes.length);
    const cloneIds = new Set(clones.map((node) => node.id));
    const presetIds = new Set(preset.nodes.map((node) => node.id));
    for (const id of cloneIds) assert.ok(!presetIds.has(id), `${preset.name} 插入后节点 ID 未重新生成`);
    for (const node of clones) {
      for (const interaction of node.interactions) {
        for (const action of interaction.actions) {
          if (action.type === 'toggle' || action.type === 'show' || action.type === 'hide') {
            assert.ok(cloneIds.has(action.nodeId), `${preset.name} 交互目标 ${action.nodeId} 未重映射`);
          }
        }
      }
    }
    // 插入页面后仍能通过规范化且不丢失节点与动作
    const project = createProject('组件测试');
    const pg = project.pages[0];
    pg.nodes = clones;
    const normalized = normalizeProject(project);
    assert.equal(normalized.pages[0].nodes.length, clones.length, `${preset.name} 规范化后节点数变化`);
    const types = new Set<NodeType>(normalized.pages[0].nodes.map((node) => node.type));
    assert.ok(types.size >= 2, `${preset.name} 节点类型过少`);
  }
});

test('图文信息卡示例组件保留展开说明的切换交互', () => {
  const preset = findBuiltinComponentPreset('builtin-info-card');
  assert.ok(preset);
  const clones = instantiateComponentTemplate(preset, { x: 500, y: 300 });
  const button = clones.find((node) => node.type === 'button');
  const hidden = clones.find((node) => node.type === 'text' && !node.visible);
  assert.ok(button && hidden, '缺少交互按钮或默认隐藏说明');
  const action = button.interactions[0]?.actions[0];
  assert.equal(action?.type, 'toggle');
  if (action?.type === 'toggle') assert.equal(action.nodeId, hidden.id);
});
