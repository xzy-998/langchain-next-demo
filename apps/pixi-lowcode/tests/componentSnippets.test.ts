/**
 * 「我的组件」纯逻辑测试：覆盖保存时的相对坐标归一化与整体尺寸记录、
 * 实例化时的 ID 唯一性、嵌套分组深拷贝、批内节点/动画片段引用重映射、相对位置保持与空输入容错。
 * 测试使用内存对象，不依赖浏览器 localStorage 或 IndexedDB。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBlankClip } from '@/shared/animationPresets';
import { createNode } from '@/shared/defaults';
import { cloneNodeDeep } from '@/shared/nodeOps';
import type { Action, GroupNode, Interaction, SceneNode } from '@/shared/types';
import {
  COMPONENT_SNIPPET_STORAGE_KEY,
  deleteSavedComponent,
  instantiateComponentTemplate,
  loadSavedComponents,
  parseSavedComponents,
  remapClonedBatchReferences,
  saveComponentTemplate,
  type SavedComponent,
} from '@/lib/componentSnippets';

/** 收集节点树（含分组子节点、动画片段、交互与动作）的全部 ID（保留重复便于检查唯一性） */
function collectIds(node: SceneNode, result: string[] = []): string[] {
  result.push(node.id);
  for (const clip of node.animations) result.push(clip.id);
  for (const interaction of node.interactions) {
    result.push(interaction.id);
    const visitAction = (action: Action): void => {
      result.push(action.id);
      if (action.type === 'branch') {
        action.then.forEach(visitAction);
        action.else.forEach(visitAction);
      }
    };
    interaction.actions.forEach(visitAction);
  }
  if (node.type === 'group') node.children.forEach((child) => collectIds(child, result));
  return result;
}

/** 创建用于测试的文本节点 */
function makeText(id: string, name: string, x: number, y: number, width: number, height: number): Extract<SceneNode, { type: 'text' }> {
  return createNode('text', { id, name, x, y, width, height, text: `${name}文字` });
}

test('保存组件时归一化相对坐标、记录整体宽高并深拷贝节点', () => {
  assert.equal(COMPONENT_SNIPPET_STORAGE_KEY, 'pixi-lowcode.component-snippets.v1');
  const first = makeText('n_first', '标题', 100, 200, 200, 50);
  const second = createNode('button', { id: 'n_second', name: '按钮', x: 340, y: 260, width: 120, height: 40 });

  const template = saveComponentTemplate({ name: '  我的卡片  ', nodes: [first, second] });
  assert.equal(template.name, '我的卡片');
  assert.ok(template.id.startsWith('cmp_'));
  assert.ok(!Number.isNaN(Date.parse(template.createdAt)), 'createdAt 应为有效时间字符串');
  assert.equal(template.width, 360);
  assert.equal(template.height, 100);
  assert.equal(template.nodes.length, 2);
  assert.equal(template.nodes[0].x, 0);
  assert.equal(template.nodes[0].y, 0);
  assert.equal(template.nodes[1].x, 240);
  assert.equal(template.nodes[1].y, 60);

  // 保存后修改原节点不应影响模板
  first.x = 999;
  first.text = '已修改';
  second.name = '已改名';
  assert.notEqual(template.nodes[0], first);
  assert.equal(template.nodes[0].x, 0);
  assert.equal((template.nodes[0] as Extract<SceneNode, { type: 'text' }>).text, '标题文字');
  assert.equal(template.nodes[1].name, '按钮');

  // 空名称回退为默认组件名；自定义时间戳与显式尺寸可被保留
  const fallback = saveComponentTemplate('   ', [makeText('n_fallback', '说明', 50, 50, 100, 30)]);
  assert.equal(fallback.name, '未命名组件');
  const explicit = saveComponentTemplate({ name: '显式尺寸', nodes: [makeText('n_size', '说明', 10, 20, 100, 30)], width: 120, height: 50, createdAt: '2026-01-02T03:04:05.000Z' });
  assert.equal(explicit.width, 120);
  assert.equal(explicit.height, 50);
  assert.equal(explicit.createdAt, '2026-01-02T03:04:05.000Z');
  assert.equal(explicit.nodes[0].x, 0);
  assert.equal(explicit.nodes[0].y, 0);
});

test('实例化组件以目标中心放置、保持相对位置并生成全局唯一新 ID', () => {
  const first = makeText('n_a', '标题', 100, 200, 200, 50);
  const second = makeText('n_b', '正文', 340, 260, 120, 40);
  const template = saveComponentTemplate({ name: '相对布局', nodes: [first, second] });

  const clones = instantiateComponentTemplate(template, { x: 960, y: 540 });
  assert.equal(clones.length, 2);
  // 包围盒 360×100，左上角应为 (960-180, 540-50) = (780, 490)
  assert.equal(clones[0].x, 780);
  assert.equal(clones[0].y, 490);
  assert.equal(clones[1].x, 1020);
  assert.equal(clones[1].y, 550);
  assert.equal(clones[1].x - clones[0].x, 240);
  assert.equal(clones[1].y - clones[0].y, 60);

  const originalIds = new Set(template.nodes.map((node) => node.id));
  const firstCloneIds = new Set<string>();
  for (const clone of clones) {
    assert.ok(!originalIds.has(clone.id), '克隆节点不应复用模板节点 ID');
    assert.ok(!firstCloneIds.has(clone.id), '同批克隆节点 ID 应唯一');
    firstCloneIds.add(clone.id);
  }
  // 再次实例化，两批的节点 ID 互不重复
  const secondBatch = instantiateComponentTemplate(template, { x: 0, y: 0 });
  for (const clone of secondBatch) {
    assert.ok(!originalIds.has(clone.id));
    assert.ok(!firstCloneIds.has(clone.id), '不同批次实例化 ID 不应重复');
  }
  // 实例化不应修改模板本身
  assert.equal(template.nodes[0].x, 0);
  assert.equal(template.nodes[1].x, 240);

  // 单个节点居中
  const single = saveComponentTemplate('单节点', [createNode('button', { id: 'n_single', name: '按钮', x: 500, y: 300, width: 200, height: 80 })]);
  const centered = instantiateComponentTemplate(single, { x: 400, y: 300 });
  assert.equal(centered[0].x, 300);
  assert.equal(centered[0].y, 260);
});

test('嵌套分组深拷贝并重映射批内节点引用、动画片段引用与分支动作', () => {
  const title = makeText('n_title', '标题', 120, 80, 300, 60);
  title.animations = [createBlankClip(), createBlankClip()];
  const button = createNode('button', { id: 'n_btn', name: '按钮', x: 140, y: 180, width: 200, height: 50 });
  button.animations = [createBlankClip()];

  const titleInteraction: Interaction = {
    id: 'i_title',
    event: 'click',
    enabled: true,
    condition: null,
    actions: [
      // 自引用 + 前向引用另一节点及其动画片段
      { id: 'ac_self', type: 'playAnimation', nodeId: title.id, clipId: title.animations[0].id },
      { id: 'ac_forward', type: 'playAnimation', nodeId: button.id, clipId: button.animations[0].id },
      {
        id: 'ac_branch',
        type: 'branch',
        condition: { variable: 'score', operator: 'gte', value: '1' },
        then: [{ id: 'ac_then', type: 'show', nodeId: button.id, effect: 'pop' }],
        else: [{ id: 'ac_else', type: 'stopAnimation', nodeId: button.id, clipId: button.animations[0].id, reset: true }],
      },
    ],
  };
  title.interactions = [titleInteraction];

  const group = createNode('group', { id: 'n_group', name: '组合', x: 100, y: 60, width: 400, height: 200 }) as GroupNode;
  group.children = [title, button];
  group.animations = [createBlankClip()];
  group.interactions = [
    {
      id: 'i_group',
      event: 'click',
      enabled: true,
      condition: null,
      actions: [{ id: 'ac_group', type: 'playAnimation', nodeId: title.id, clipId: title.animations[1].id }],
    },
  ];

  const template = saveComponentTemplate('分组组件', [group]);
  assert.equal(template.width, 400);
  assert.equal(template.height, 200);
  assert.equal(template.nodes[0].type, 'group');
  assert.equal(template.nodes[0].x, 0);
  assert.equal(template.nodes[0].y, 0);

  const originalIds = new Set(collectIds(group));
  const clones = instantiateComponentTemplate(template, { x: 500, y: 400 });
  assert.equal(clones.length, 1);
  const cloneGroup = clones[0];
  assert.equal(cloneGroup.type, 'group');
  if (cloneGroup.type !== 'group') return;
  assert.equal(cloneGroup.x, 300);
  assert.equal(cloneGroup.y, 300);
  assert.equal(cloneGroup.children.length, 2);
  const cloneTitle = cloneGroup.children[0];
  const cloneButton = cloneGroup.children[1];
  assert.equal(cloneTitle.type, 'text');
  assert.equal(cloneButton.type, 'button');
  // 子节点位置保持组内相对坐标，不受组偏移影响
  assert.equal(cloneTitle.x, 120);
  assert.equal(cloneTitle.y, 80);
  assert.equal(cloneButton.x, 140);
  assert.equal(cloneButton.y, 180);

  // 所有 ID（节点、动画、交互、动作、分支子动作）均为新 ID 且互不重复
  const cloneIdList = collectIds(cloneGroup);
  const cloneIds = new Set(cloneIdList);
  assert.equal(cloneIds.size, cloneIdList.length, '克隆树中存在重复 ID');
  for (const id of cloneIdList) {
    assert.ok(!originalIds.has(id), `克隆后仍复用旧 ID：${id}`);
  }

  const cloneTitleInteraction = cloneTitle.interactions[0];
  assert.equal(cloneTitleInteraction.id !== 'i_title', true);
  assert.ok(cloneTitleInteraction.actions.length === 3);
  const selfAction = cloneTitleInteraction.actions[0];
  const forwardAction = cloneTitleInteraction.actions[1];
  const branchAction = cloneTitleInteraction.actions[2];
  assert.equal(selfAction.type, 'playAnimation');
  if (selfAction.type === 'playAnimation') {
    assert.equal(selfAction.nodeId, cloneTitle.id);
    assert.equal(selfAction.clipId, cloneTitle.animations[0].id);
  }
  assert.equal(forwardAction.type, 'playAnimation');
  if (forwardAction.type === 'playAnimation') {
    assert.equal(forwardAction.nodeId, cloneButton.id);
    assert.equal(forwardAction.clipId, cloneButton.animations[0].id);
  }
  assert.equal(branchAction.type, 'branch');
  if (branchAction.type === 'branch') {
    assert.deepEqual(branchAction.condition, { variable: 'score', operator: 'gte', value: '1' });
    const thenAction = branchAction.then[0];
    const elseAction = branchAction.else[0];
    assert.equal(thenAction.type, 'show');
    if (thenAction.type === 'show') assert.equal(thenAction.nodeId, cloneButton.id);
    assert.equal(elseAction.type, 'stopAnimation');
    if (elseAction.type === 'stopAnimation') {
      assert.equal(elseAction.nodeId, cloneButton.id);
      assert.equal(elseAction.clipId, cloneButton.animations[0].id);
      assert.equal(elseAction.reset, true);
    }
  }

  // 分组自身的交互引用也需映射到新节点与新动画片段
  const groupAction = cloneGroup.interactions[0].actions[0];
  assert.equal(groupAction.type, 'playAnimation');
  if (groupAction.type === 'playAnimation') {
    assert.equal(groupAction.nodeId, cloneTitle.id);
    assert.equal(groupAction.clipId, cloneTitle.animations[1].id);
  }
  assert.ok(cloneTitle.animations[0].id !== title.animations[0].id);
  assert.ok(cloneTitle.animations[0].id !== cloneTitle.animations[1].id);

  // 模板中的原始节点与引用保持不变
  assert.equal(title.x, 120);
  assert.equal(title.id, 'n_title');
  assert.equal((title.interactions[0].actions[0] as Extract<Action, { type: 'playAnimation' }>).nodeId, 'n_title');
  assert.equal(button.interactions.length, 0);
  assert.equal(cloneButton.interactions.length, 0);
});

test('批内引用重映射工具可复用于跨页复制粘贴流程', () => {
  // 模拟编辑器剪贴板：复制两个相互引用的节点后，在另一页以共享 idMap 深拷贝并补全引用
  const sourceA = makeText('n_copy_a', '说明', 100, 100, 220, 50);
  sourceA.animations = [createBlankClip()];
  const sourceB = createNode('button', { id: 'n_copy_b', name: '按钮', x: 140, y: 180, width: 180, height: 50 });
  sourceB.animations = [createBlankClip()];
  const clickAction: Action = {
    id: 'ac_copy_play',
    type: 'playAnimation',
    nodeId: sourceB.id,
    clipId: sourceB.animations[0].id,
  };
  sourceA.interactions = [
    {
      id: 'i_copy_click',
      event: 'click',
      enabled: true,
      condition: null,
      actions: [clickAction],
    },
  ];

  const idMap = new Map<string, string>();
  const sources = [sourceA, sourceB];
  const clones = sources.map((node) => cloneNodeDeep(node, idMap, 28, 28));
  remapClonedBatchReferences(sources, clones, idMap);

  assert.notEqual(clones[0].id, sourceA.id);
  assert.notEqual(clones[1].id, sourceB.id);
  assert.equal(clones[0].x, sourceA.x + 28);
  assert.equal(clones[1].y, sourceB.y + 28);
  const clonedAction = clones[0].interactions[0].actions[0];
  assert.equal(clonedAction.type, 'playAnimation');
  if (clonedAction.type === 'playAnimation') {
    assert.equal(clonedAction.nodeId, clones[1].id, '应重映射到同批粘贴后的目标节点');
    assert.equal(clonedAction.clipId, clones[1].animations[0].id, '应重映射到同批粘贴后的动画片段');
  }
  assert.notEqual(clones[1].animations[0].id, sourceB.animations[0].id);
});

test('空输入、损坏数据与无存储环境均安全容错', () => {
  const empty = saveComponentTemplate('', []);
  assert.equal(empty.nodes.length, 0);
  assert.equal(empty.width, 0);
  assert.equal(empty.height, 0);
  assert.equal(empty.name, '未命名组件');
  assert.deepEqual(instantiateComponentTemplate(empty, { x: 100, y: 100 }), []);

  assert.deepEqual(instantiateComponentTemplate(null, { x: 0, y: 0 }), []);
  assert.deepEqual(instantiateComponentTemplate(undefined), []);
  const broken = { id: 'cmp_broken', name: '坏数据', createdAt: '', width: 0, height: 0, nodes: [] } as unknown as SavedComponent;
  assert.deepEqual(instantiateComponentTemplate(broken, { x: 10, y: 10 }), []);

  // 非法中心坐标回退到 (0, 0)，非法尺寸回退到节点包围盒
  const node = makeText('n_center', '标题', 0, 0, 100, 40);
  const template = {
    id: 'cmp_fallback',
    name: '回退尺寸',
    createdAt: new Date().toISOString(),
    width: Number.NaN,
    height: 0,
    nodes: [node],
  } as unknown as SavedComponent;
  const fallback = instantiateComponentTemplate(template, { x: Number.NaN, y: Number.NaN });
  assert.equal(fallback.length, 1);
  assert.equal(fallback[0].x, -50);
  assert.equal(fallback[0].y, -20);

  // 序列化解析与损坏记录过滤
  assert.deepEqual(parseSavedComponents(null), []);
  assert.deepEqual(parseSavedComponents(''), []);
  assert.deepEqual(parseSavedComponents('not-json'), []);
  assert.deepEqual(parseSavedComponents('{}'), []);
  const valid = saveComponentTemplate('有效组件', [makeText('n_valid', '标题', 0, 0, 100, 40)]);
  const parsed = parseSavedComponents(JSON.stringify([valid, null, { id: '' }, { id: 'x', name: '缺字段', createdAt: '2026-01-01', width: 10, height: 10, nodes: [] }]));
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].id, valid.id);
  assert.equal(parsed[0].nodes[0].id, 'n_valid');

  // 无 localStorage 的 Node 环境：读取返回空数组，删除不抛错
  assert.deepEqual(loadSavedComponents(), []);
  assert.doesNotThrow(() => deleteSavedComponent(''));
  assert.doesNotThrow(() => deleteSavedComponent('cmp_not_exist'));
});
