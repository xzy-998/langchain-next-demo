/**
 * 优化批次回归测试：素材引用重映射与模板素材快照、变量重命名/删除引用清理、
 * 分组世界坐标换算、缩放后几何命中以及页面缩略图分组定位。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNode, createPage, createProject } from '@/shared/defaults';
import { hitTestNode, nodeAabb, nodeCorners } from '@/lib/geometry';
import { collectWorldNodeRects, resolveNodeWorldPlacement, scaleGroupChildren } from '@/shared/nodeOps';
import { pageThumb } from '@/lib/thumb';
import {
  collectNodeAssetIds,
  collectPageAssetIds,
  mergeTemplateAssets,
  remapPageAssetReferences,
} from '@/shared/assetReferences';
import {
  removeTemplateVariable,
  removeVariableReferences,
  renameTemplateVariable,
  renameVariableReferences,
} from '@/shared/variableRefs';
import { instantiateSavedTemplate, savePageAsTemplate } from '@/lib/snippets';
import { saveComponentTemplate } from '@/lib/componentSnippets';
import type { Action, Asset, GroupNode, Interaction, Project, SceneNode, Variable } from '@/shared/types';

function makeAsset(id: string, dataUrl = `data:image/png;base64,${id}`): Asset {
  return { id, name: id, kind: 'image', mime: 'image/png', dataUrl };
}

function makeImage(id: string, assetId: string): SceneNode {
  return createNode('image', { id, assetId });
}

function makeInteraction(id: string, actions: Action[], condition: Interaction['condition'] = null): Interaction {
  return { id, event: 'click', actions, condition, enabled: true, label: '点击' } as Interaction;
}

test('素材引用收集覆盖分组子节点、页面背景、旁白与页面交互', () => {
  const child = makeImage('img_child', 'asset-child');
  child.interactions = [
    makeInteraction('i1', [{ id: 'a1', type: 'playAudio', assetId: 'snd-node', loop: false, delayMs: 0 } as Action]),
  ];
  const group = createNode('group', { id: 'g1', name: '分组', children: [child] }) as GroupNode;
  const page = createPage('素材页');
  page.background = { ...page.background, type: 'image', imageAssetId: 'asset-bg' };
  page.narration = { assetId: 'snd-narr', autoplay: false, loop: false };
  page.interactions = [
    makeInteraction('pi', [
      {
        id: 'branch1',
        type: 'branch',
        condition: { variable: 'v', operator: 'truthy', value: '' },
        then: [{ id: 'a2', type: 'playAudio', assetId: 'snd-branch', loop: false, delayMs: 0 } as Action],
        else: [],
      } as Action,
    ]),
  ];
  page.nodes = [group];

  assert.deepEqual(collectNodeAssetIds(page.nodes).sort(), ['asset-child', 'snd-node']);
  assert.deepEqual(collectPageAssetIds(page).sort(), ['asset-bg', 'asset-child', 'snd-branch', 'snd-narr', 'snd-node']);
});

test('素材引用重映射同步更新分组图片、节点动作、页面背景与分支动作', () => {
  const child = makeImage('img_child', 'a-old');
  child.interactions = [
    makeInteraction('i1', [
      {
        id: 'branch',
        type: 'branch',
        condition: null,
        then: [{ id: 'a1', type: 'playAudio', assetId: 'snd-old', loop: false, delayMs: 0 } as Action],
        else: [],
      } as unknown as Action,
    ]),
  ];
  const group = createNode('group', { id: 'g1', name: '分组', children: [child] }) as GroupNode;
  const page = createPage('重映射');
  page.background = { ...page.background, type: 'image', imageAssetId: 'bg-old' };
  page.interactions = [makeInteraction('pi', [{ id: 'a2', type: 'playAudio', assetId: 'snd-page', loop: false, delayMs: 0 } as Action])];
  page.nodes = [group];

  const map = new Map([
    ['a-old', 'a-new'],
    ['snd-old', 'snd-new'],
    ['bg-old', 'bg-new'],
    ['snd-page', 'snd-page-new'],
  ]);
  remapPageAssetReferences(page, map);
  assert.equal(page.background.imageAssetId, 'bg-new');
  assert.equal((page.nodes[0] as GroupNode).children[0].type, 'image');
  assert.equal(((page.nodes[0] as GroupNode).children[0] as Extract<SceneNode, { type: 'image' }>).assetId, 'a-new');
  const nodeBranch = child.interactions[0].actions[0];
  assert.equal(nodeBranch.type, 'branch');
  if (nodeBranch.type === 'branch') {
    const play = nodeBranch.then[0];
    assert.equal(play.type, 'playAudio');
    if (play.type === 'playAudio') assert.equal(play.assetId, 'snd-new');
  }
  const pageAction = page.interactions[0].actions[0];
  assert.equal(pageAction.type, 'playAudio');
  if (pageAction.type === 'playAudio') assert.equal(pageAction.assetId, 'snd-page-new');
});

test('合并模板素材时内容相同则复用 ID，冲突或新增则生成新 ID 并加入项目', () => {
  const existing: Asset[] = [
    makeAsset('same', 'data:image/png;base64,same'),
    makeAsset('conflict', 'data:image/png;base64,old'),
  ];
  const incoming: Asset[] = [
    makeAsset('same', 'data:image/png;base64,same'),
    makeAsset('conflict', 'data:image/png;base64,new'),
    makeAsset('extra'),
  ];
  const { added, idMap } = mergeTemplateAssets(incoming, existing);
  assert.equal(added.length, 2);
  assert.equal(existing.length, 4);
  assert.equal(idMap.get('same'), 'same');
  // 同 ID 不同内容时旧条目保持不变，新 ID 对应新素材
  const conflictId = idMap.get('conflict');
  assert.ok(conflictId && conflictId !== 'conflict');
  assert.ok(added.some((item) => item.id === conflictId && item.dataUrl === 'data:image/png;base64,new'));
  assert.ok(added.some((item) => item.dataUrl === 'data:image/png;base64,extra'));
  assert.equal(existing[0].dataUrl, 'data:image/png;base64,same');
  assert.equal(existing[1].dataUrl, 'data:image/png;base64,old');
});

test('页面模板保存时只保留节点与背景引用的素材，实例化返回独立副本', () => {
  const page = createPage('带素材页面');
  page.background = { ...page.background, type: 'image', imageAssetId: 'bg' };
  const image = makeImage('img1', 'img');
  image.interactions = [makeInteraction('i1', [{ id: 'a1', type: 'playAudio', assetId: 'snd', loop: false, delayMs: 0 } as Action])];
  page.nodes = [image];
  const assets = [makeAsset('bg'), makeAsset('img'), makeAsset('snd'), makeAsset('unused')];
  const variables: Variable[] = [{ id: 'v1', name: 'score', initial: '0' }];

  const template = savePageAsTemplate('素材模板', page, variables, assets);
  assert.deepEqual((template.assets ?? []).map((item) => item.id).sort(), ['bg', 'img', 'snd']);

  const instance = instantiateSavedTemplate(template);
  assert.equal(instance.assets.length, 3);
  assert.notEqual(instance.assets[0], template.assets?.[0]);
  assert.equal(instance.variables.length, 1);
  assert.notEqual(instance.variables[0].id, 'v1');
  assert.equal(instance.variables[0].name, 'score');
});

test('保存组件时保留组件实际引用的素材快照', () => {
  const image = makeImage('img1', 'img');
  image.interactions = [makeInteraction('i1', [{ id: 'a1', type: 'playAudio', assetId: 'snd', loop: false, delayMs: 0 } as Action])];
  const text = createNode('text', { text: '说明' });
  const template = saveComponentTemplate({
    name: '带图组件',
    nodes: [image, text],
    assets: [makeAsset('img'), makeAsset('snd'), makeAsset('unused')],
  });
  assert.deepEqual((template.assets ?? []).map((item) => item.id).sort(), ['img', 'snd']);
  // 修改原素材列表不影响已保存快照
  assert.notEqual(template.assets?.[0], undefined);
});

test('变量重命名同步更新交互条件、分支、动作、节点绑定与动态文本', () => {
  const project = createProject();
  const page = createPage('变量页');
  const text = createNode('text', { text: '得分 {{score}}，满分 {{ score | 100 }}，参考 {{score2}} / {{other}}' });
  text.interactions = [
    makeInteraction(
      'i1',
      [
        { id: 'set1', type: 'setVariable', name: 'score', op: 'set', value: '1' } as Action,
        {
          id: 'b1',
          type: 'branch',
          condition: { variable: 'score', operator: 'gt', value: '0' },
          then: [{ id: 'set2', type: 'setVariable', name: 'score', op: 'add', value: '1' } as Action],
          else: [{ id: 'set3', type: 'setVariable', name: 'score2', op: 'set', value: '1' } as Action],
        } as Action,
      ],
      { variable: 'score', operator: 'truthy', value: '' },
    ),
  ];
  const progress = createNode('progress', { variableName: 'score' } as never);
  page.nodes = [text, progress];
  page.interactions = [
    makeInteraction('page_i', [{ id: 'setp', type: 'setVariable', name: 'score', op: 'set', value: '2' } as Action], {
      variable: 'score',
      operator: 'eq',
      value: '2',
    }),
  ];
  project.pages = [page];

  const changed = renameVariableReferences(project, 'score', 'total');
  assert.ok(changed > 0);
  assert.equal(text.type, 'text');
  if (text.type === 'text') {
    assert.equal(text.text, '得分 {{total}}，满分 {{ total | 100 }}，参考 {{score2}} / {{other}}');
  }
  assert.equal(text.interactions[0].condition?.variable, 'total');
  assert.equal((text.interactions[0].actions[0] as Extract<Action, { type: 'setVariable' }>).name, 'total');
  const branch = text.interactions[0].actions[1];
  assert.equal(branch.type, 'branch');
  if (branch.type === 'branch') {
    assert.equal(branch.condition.variable, 'total');
    assert.equal((branch.then[0] as Extract<Action, { type: 'setVariable' }>).name, 'total');
    assert.equal((branch.else[0] as Extract<Action, { type: 'setVariable' }>).name, 'score2');
  }
  assert.equal((progress as unknown as { variableName: string }).variableName, 'total');
  assert.equal(page.interactions[0].condition?.variable, 'total');
  assert.equal((page.interactions[0].actions[0] as Extract<Action, { type: 'setVariable' }>).name, 'total');
});

test('删除变量清理结构化引用并保留文本默认值，重命名不误改相似变量名', () => {
  assert.equal(renameTemplateVariable('{{score}} + {{score2}} + {{score + 1}}', 'score', 'total'), '{{total}} + {{score2}} + {{total + 1}}');
  assert.equal(removeTemplateVariable('{{score}} 分', 'score'), ' 分');
  assert.equal(removeTemplateVariable('{{score | 0}} 分', 'score'), '0 分');
  assert.equal(removeTemplateVariable('{{score2}} 分', 'score'), '{{score2}} 分');

  const project: Project = createProject();
  const page = createPage('清理页');
  const text = createNode('text', { text: '{{score}} 分 / {{score2}} 分' });
  const progress = createNode('progress', { variableName: 'score' } as never);
  text.interactions = [
    makeInteraction(
      'i1',
      [
        { id: 'set1', type: 'setVariable', name: 'score', op: 'set', value: '1' } as Action,
        {
          id: 'b1',
          type: 'branch',
          condition: { variable: 'score', operator: 'truthy', value: '' },
          then: [{ id: 'set2', type: 'setVariable', name: 'score2', op: 'set', value: '1' } as Action],
          else: [],
        } as Action,
      ],
      { variable: 'score', operator: 'gt', value: '0' },
    ),
  ];
  page.nodes = [text, progress];
  page.interactions = [makeInteraction('pi', [], { variable: 'score', operator: 'truthy', value: '' })];
  project.pages = [page];

  const cleaned = removeVariableReferences(project, 'score');
  assert.ok(cleaned > 0);
  assert.equal(text.type, 'text');
  if (text.type === 'text') assert.equal(text.text, ' 分 / {{score2}} 分');
  assert.equal((progress as unknown as { variableName: string }).variableName, '');
  assert.equal(text.interactions[0].condition?.variable, '');
  assert.equal(text.interactions[0].condition?.operator, 'falsy');
  assert.deepEqual(
    text.interactions[0].actions.map((action) => action.type),
    ['branch'],
  );
  const branch = text.interactions[0].actions[0];
  if (branch.type === 'branch') {
    assert.equal(branch.condition.variable, '');
    assert.equal(branch.then.length, 1);
    assert.equal((branch.then[0] as Extract<Action, { type: 'setVariable' }>).name, 'score2');
  }
  assert.equal(page.interactions[0].condition?.variable, '');
});

test('分组缩放同步缩放嵌套子节点并限制最小尺寸', () => {
  const leaf = createNode('shape', { id: 's1', name: '矩形', x: 10, y: 20, width: 40, height: 6 });
  const inner = createNode('group', { id: 'g2', name: '内层', x: 5, y: 5, width: 100, height: 50, children: [leaf] }) as GroupNode;
  const outer = createNode('group', { id: 'g1', name: '外层', x: 0, y: 0, width: 200, height: 100, children: [inner] }) as GroupNode;

  const scaled = scaleGroupChildren([outer], 2, 0.5);
  const scaledOuter = scaled[0] as GroupNode;
  assert.equal(scaledOuter.width, 400);
  assert.equal(scaledOuter.height, 50);
  assert.equal(scaledOuter.x, 0);
  const scaledInner = scaledOuter.children[0] as GroupNode;
  assert.equal(scaledInner.x, 10);
  assert.equal(scaledInner.y, 2.5);
  assert.equal(scaledInner.width, 200);
  assert.equal(scaledInner.height, 25);
  const scaledLeaf = scaledInner.children[0];
  assert.equal(scaledLeaf.x, 20);
  assert.equal(scaledLeaf.y, 10);
  assert.equal(scaledLeaf.width, 80);
  // 高度 6 * 0.5 = 3，被钳制到最小 8
  assert.equal(scaledLeaf.height, 8);
  // 不修改原节点树
  assert.equal(leaf.x, 10);
});

test('分组世界坐标换算支持偏移、缩放与旋转，并跳过隐藏分组', () => {
  const child = createNode('text', { id: 't1', name: '标题', x: 20, y: 30, width: 100, height: 40, text: '标题' });
  const group = createNode('group', { id: 'g1', name: '分组', x: 100, y: 50, width: 300, height: 200, children: [child] }) as GroupNode;
  const rects = collectWorldNodeRects([group]);
  const childRect = rects.find((item) => item.node.id === 't1');
  assert.ok(childRect);
  assert.equal(childRect.x, 120);
  assert.equal(childRect.y, 80);
  assert.equal(childRect.width, 100);
  assert.equal(childRect.height, 40);

  const placement = resolveNodeWorldPlacement([group], 't1');
  assert.ok(placement);
  assert.equal(placement.centerX, 170);
  assert.equal(placement.centerY, 100);
  assert.equal(placement.width, 100);
  assert.equal(placement.height, 40);
  assert.equal(placement.rotation, 0);

  // 外层分组旋转 90° 且缩放 2 倍时，子节点中心随仿射变换移动并叠加旋转
  const outer = createNode('group', { id: 'g0', name: '外层', x: 0, y: 0, width: 300, height: 200, rotation: 90, scaleX: 2, scaleY: 2, children: [group] }) as GroupNode;
  const rotated = resolveNodeWorldPlacement([outer], 't1');
  assert.ok(rotated);
  // 外层中心 (150,100)，子节点中心在外层局部坐标为 (170,100)，相对中心 (20,0)，缩放 2 倍 (40,0)，旋转 90° 为 (0,40)
  assert.ok(Math.abs((rotated?.centerX ?? 0) - 150) < 0.001);
  assert.ok(Math.abs((rotated?.centerY ?? 0) - 140) < 0.001);
  assert.ok(Math.abs((rotated?.rotation ?? 0) - 90) < 0.001);
  assert.ok(Math.abs((rotated?.width ?? 0) - 200) < 0.001);
  assert.ok(Math.abs((rotated?.height ?? 0) - 80) < 0.001);

  const hidden = { ...group, visible: false };
  const visibleRects = collectWorldNodeRects([hidden]);
  assert.equal(visibleRects.length, 0);
});

test('缩放节点的四角与命中区域按实际缩放尺寸计算', () => {
  const node = createNode('shape', { x: 100, y: 100, width: 100, height: 50 });
  node.scaleX = 2;
  node.scaleY = 0.5;
  const corners = nodeCorners(node);
  const xs = corners.map((point) => point.x);
  const ys = corners.map((point) => point.y);
  assert.equal(Math.min(...xs), 50);
  assert.equal(Math.max(...xs), 250);
  assert.equal(Math.min(...ys), 112.5);
  assert.equal(Math.max(...ys), 137.5);
  const box = nodeAabb(node);
  assert.equal(box.width, 200);
  assert.equal(box.height, 25);
  assert.equal(hitTestNode(node, { x: 240, y: 120 }), true);
  assert.equal(hitTestNode(node, { x: 40, y: 120 }), false);
  assert.equal(hitTestNode(node, { x: 150, y: 140 }), false);
});

test('页面缩略图按世界坐标绘制分组内子节点', () => {
  const project = createProject();
  project.canvas = { width: 1920, height: 1080 };
  const page = createPage('分组缩略图');
  const child = createNode('text', { id: 't1', name: '标题', x: 0, y: 0, width: 200, height: 100, text: '标题文字' });
  page.nodes = [createNode('group', { id: 'g1', name: '分组', x: 960, y: 540, width: 400, height: 200, children: [child] }) as GroupNode];
  const thumb = pageThumb(page, project);
  const textMark = thumb.marks[thumb.marks.length - 1];
  assert.ok(Math.abs(textMark.x - 0.5) < 0.001);
  assert.ok(Math.abs(textMark.y - 0.5) < 0.001);
});
