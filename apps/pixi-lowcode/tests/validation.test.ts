/**
 * 项目校验与规范化模块（src/shared/validation.ts）单元测试：
 * 覆盖 SCHEMA_VERSION、normalizeProject（元信息、画布、页面、转场、背景、资源、变量、设置）、
 * normalizeNodes/normalizeNode（通用字段与各类型节点的默认值、范围限制、枚举回退、分组 ID 去重）、
 * normalizeAnimations（片段参数与关键帧）、normalizeInteractions（事件、条件与动作）、
 * sanitizeUrl、parseProjectFile，以及合法项目再次规范化后的幂等性。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SCHEMA_VERSION,
  normalizeAnimations,
  normalizeChapterCard,
  normalizeGameHooks,
  normalizeGameSettings,
  normalizeGuideConfig,
  normalizeInteractions,
  normalizeNodes,
  normalizePageBeat,
  normalizeProject,
  normalizeQuizBehavior,
  parseProjectFile,
  sanitizeUrl,
  validateGameSettings,
} from '../src/shared/validation';
import { DEFAULT_GUIDE_CHARACTER, DEFAULT_QUIZ_BEHAVIOR, createDefaultGameSettings, createNode, createProject } from '../src/shared/defaults';
import { cloneNodeDeep, clonePage } from '../src/shared/nodeOps';
import { CHART_PALETTE, DEFAULT_FONT } from '../src/shared/palette';
import type { InteractionEvent, SceneNode } from '../src/shared/types';

type NodeOf<T extends SceneNode['type']> = Extract<SceneNode, { type: T }>;

function nodeOfType<T extends SceneNode['type']>(nodes: SceneNode[], type: T): NodeOf<T> {
  const found = nodes.find((node): node is NodeOf<T> => node.type === type);
  assert.ok(found, `未找到类型为 ${type} 的节点`);
  return found;
}

test('SCHEMA_VERSION 固定为 pixi-lowcode/v1 且写入规范化项目', () => {
  assert.equal(SCHEMA_VERSION, 'pixi-lowcode/v1');
  const project = normalizeProject({ pages: [] });
  assert.equal(project.schema, SCHEMA_VERSION);
  assert.equal(project.schema, 'pixi-lowcode/v1');
});

test('非对象与缺少页面数组的输入抛出中文错误', () => {
  const invalidTop: unknown[] = [null, undefined, [], '文本', 42, true];
  for (const input of invalidTop) {
    assert.throws(() => normalizeProject(input), /项目内容不是有效的对象/);
  }
  const missingPages: unknown[] = [{}, { pages: null }, { pages: {} }, { pages: '[]' }, { pages: 1 }];
  for (const input of missingPages) {
    assert.throws(() => normalizeProject(input), /项目文件缺少页面数据/);
  }
});

test('页面数组过滤非法项、去重 ID 并在空页时生成默认封面页', () => {
  for (const rawPages of [[], [null, 'bad', 1, []]]) {
    const project = normalizeProject({ pages: rawPages });
    assert.equal(project.pages.length, 1);
    assert.match(project.pages[0].id, /^p_/);
    assert.equal(project.pages[0].name, '封面');
    assert.deepEqual(project.pages[0].nodes, []);
  }

  const project = normalizeProject({
    pages: [
      { id: 'dup', name: '  第一页  ' },
      { id: 'dup', name: '   ' },
      null,
      'bad',
      [],
      { id: '  keep  ', name: 123, notes: 99, autoAdvanceSec: 5000 },
      { autoAdvanceSec: -3, notes: '备注' },
    ],
  });
  assert.equal(project.pages.length, 4);
  const [first, second, third, fourth] = project.pages;
  assert.equal(first.id, 'dup');
  assert.equal(first.name, '第一页');
  assert.notEqual(second.id, 'dup');
  assert.match(second.id, /^p_/);
  assert.equal(second.name, '第 2 页');
  assert.equal(third.id, 'keep');
  assert.equal(third.name, '第 3 页');
  assert.equal(third.notes, '');
  assert.equal(third.autoAdvanceSec, 3600);
  assert.match(fourth.id, /^p_/);
  assert.equal(fourth.name, '第 4 页');
  assert.equal(fourth.autoAdvanceSec, 0);
  assert.equal(fourth.notes, '备注');
  const pageIds = project.pages.map((page) => page.id);
  assert.equal(new Set(pageIds).size, pageIds.length);
});

test('页面转场继承设置默认值并规范化枚举与时长', () => {
  const project = normalizeProject({
    pages: [
      { id: 'p1' },
      { id: 'p2', transition: { type: 'wipe', duration: 20000, easing: 'not-easing' } },
      { id: 'p3', transition: { type: 'unknown', duration: -5, easing: 'linear' } },
      { id: 'p4', transition: 'bad' },
    ],
    settings: { defaultTransition: { type: 'zoom', duration: 900, easing: 'linear' } },
  });
  assert.deepEqual(project.settings.defaultTransition, { type: 'zoom', duration: 900, easing: 'linear' });
  assert.deepEqual(project.pages[0].transition, { type: 'zoom', duration: 900, easing: 'linear' });
  assert.deepEqual(project.pages[1].transition, { type: 'wipe', duration: 10000, easing: 'linear' });
  assert.deepEqual(project.pages[2].transition, { type: 'zoom', duration: 0, easing: 'linear' });
  assert.deepEqual(project.pages[3].transition, { type: 'zoom', duration: 900, easing: 'linear' });

  const defaults = normalizeProject({ pages: [{ id: 'p' }], settings: 'bad' });
  assert.deepEqual(defaults.settings, {
    defaultTransition: { type: 'fade', duration: 420, easing: 'easeInOutCubic' },
  });
  assert.deepEqual(defaults.pages[0].transition, { type: 'fade', duration: 420, easing: 'easeInOutCubic' });
});

test('项目元信息默认值、日期校验与模板标识过滤', () => {
  const base = normalizeProject({ pages: [] });
  assert.equal(base.name, '未命名项目');
  assert.equal(base.description, '');
  assert.match(base.id, /^proj_/);
  assert.equal(Number.isNaN(Date.parse(base.createdAt)), false);
  assert.equal(Number.isNaN(Date.parse(base.updatedAt)), false);
  assert.equal('templateId' in base, false);
  assert.deepEqual(base.assets, []);
  assert.deepEqual(base.variables, []);

  const custom = normalizeProject({
    id: '  proj-custom  ',
    name: '  我的演示  ',
    description: '描述文本',
    createdAt: '2024-01-02T03:04:05.000Z',
    updatedAt: 'not-a-date',
    templateId: 'tpl-1',
    extraTopLevel: 'drop',
    pages: [],
  });
  assert.equal(custom.id, 'proj-custom');
  assert.equal(custom.name, '我的演示');
  assert.equal(custom.description, '描述文本');
  assert.equal(custom.createdAt, '2024-01-02T03:04:05.000Z');
  assert.notEqual(custom.updatedAt, 'not-a-date');
  assert.equal(Number.isNaN(Date.parse(custom.updatedAt)), false);
  assert.equal(custom.templateId, 'tpl-1');
  assert.equal('extraTopLevel' in custom, false);

  assert.equal(normalizeProject({ name: '   ', pages: [] }).name, '未命名项目');
  assert.equal(normalizeProject({ name: 123, description: 456, pages: [] }).description, '');
  assert.equal('templateId' in normalizeProject({ templateId: '', pages: [] }), false);
  assert.equal('templateId' in normalizeProject({ templateId: 123, pages: [] }), false);
});

test('画布尺寸解析数字字符串、四舍五入并限制在 320~4096', () => {
  const canvasOf = (canvas: unknown) => normalizeProject({ pages: [], canvas }).canvas;
  assert.deepEqual(canvasOf(null), { width: 1920, height: 1080 });
  assert.deepEqual(canvasOf('bad'), { width: 1920, height: 1080 });
  assert.deepEqual(canvasOf({ width: 100, height: 100 }), { width: 320, height: 320 });
  assert.deepEqual(canvasOf({ width: 99999, height: 99999 }), { width: 4096, height: 4096 });
  assert.deepEqual(canvasOf({ width: 200.7, height: 5000 }), { width: 320, height: 4096 });
  assert.deepEqual(canvasOf({ width: 1280.6, height: 720.2 }), { width: 1281, height: 720 });
  assert.deepEqual(canvasOf({ width: '1280', height: '720' }), { width: 1280, height: 720 });
  assert.deepEqual(canvasOf({ width: 'abc', height: null }), { width: 1920, height: 1080 });
});

test('页面背景字段补全默认值并回退非法枚举与越界数值', () => {
  const pages = normalizeProject({
    pages: [
      {
        background: {
          type: 'gradient',
          color: '#ABC',
          color2: '#123',
          angle: 400,
          imageFit: 'contain',
          overlayColor: '#FfF',
          overlayOpacity: 2,
          extra: 'drop',
        },
      },
      { background: { type: 'video', imageFit: 'stretch', angle: -10, overlayOpacity: -1 } },
      { background: 'bad' },
    ],
  }).pages;

  assert.deepEqual(pages[0].background, {
    type: 'gradient',
    color: '#aabbcc',
    color2: '#112233',
    angle: 360,
    imageAssetId: '',
    imageFit: 'contain',
    overlayColor: '#ffffff',
    overlayOpacity: 1,
  });

  const second = pages[1].background;
  assert.equal(second.type, 'solid');
  assert.equal(second.angle, 0);
  assert.equal(second.imageFit, 'cover');
  assert.equal(second.overlayOpacity, 0);
  assert.equal(second.color.toLowerCase(), '#f7f8f5');
  assert.equal(second.color2.toLowerCase(), '#e8f0ec');
  assert.equal(second.overlayColor.toLowerCase(), '#0e1b1c');

  const third = pages[2].background;
  assert.equal(third.type, 'solid');
  assert.equal(third.angle, 135);
  assert.equal(third.imageFit, 'cover');
  assert.equal(third.imageAssetId, '');
  assert.equal(third.color.toLowerCase(), '#f7f8f5');
});

test('页面背景图片与旁白引用资源时校验存在性并回退', () => {
  const project = normalizeProject({
    pages: [
      { id: 'p1', background: { type: 'image', imageAssetId: 'imgA' }, narration: { assetId: 'audA' } },
      { id: 'p2', background: { type: 'image', imageAssetId: 'missing' }, narration: { assetId: 'missing' } },
      { id: 'p3', background: { type: 'image', imageAssetId: 'badImg' }, narration: { assetId: 'imgA' } },
      { id: 'p4', narration: { assetId: 'audA', autoplay: false, loop: true } },
    ],
    assets: [
      { id: 'imgA', kind: 'image', dataUrl: 'data:image/png;base64,AAA' },
      { id: 'badImg', kind: 'image', dataUrl: 'data:text/html;base64,AAA' },
      { id: 'audA', kind: 'audio', dataUrl: 'data:audio/mpeg;base64,BBB' },
      { id: 'imgAsAudio', kind: 'audio', dataUrl: 'data:image/png;base64,AAA' },
    ],
  });
  assert.equal(project.assets.length, 2);
  const [p1, p2, p3, p4] = project.pages;
  assert.equal(p1.background.type, 'image');
  assert.equal(p1.background.imageAssetId, 'imgA');
  assert.deepEqual(p1.narration, { assetId: 'audA', autoplay: true, loop: false });

  assert.equal(p2.background.type, 'solid');
  assert.equal(p2.background.imageAssetId, '');
  assert.equal(p2.narration, null);

  assert.equal(p3.background.type, 'solid');
  assert.equal(p3.background.imageAssetId, '');
  assert.equal(p3.narration, null);

  assert.equal(p4.background.type, 'solid');
  assert.equal(p4.background.imageAssetId, '');
  assert.deepEqual(p4.narration, { assetId: 'audA', autoplay: false, loop: true });
});

test('资产列表仅保留合法图片与音频 data URL 并补全字段、去重 ID', () => {
  const assets = normalizeProject({
    pages: [],
    assets: [
      { id: 'img1', kind: 'image', dataUrl: 'data:image/png;base64,AAA', width: 120, height: 80, size: 1024 },
      { id: 'img2', kind: 'image', name: '   ', dataUrl: 'data:image/svg+xml;base64,CCC' },
      { id: 'skipHtml', kind: 'image', dataUrl: 'data:text/html;base64,AAA' },
      { id: 'skipTiff', kind: 'image', dataUrl: 'data:image/tiff;base64,AAA' },
      { id: 'aud1', kind: 'audio', name: ' 旁白 ', dataUrl: 'data:audio/mpeg;base64,BBB', width: 10, height: 10, size: 512 },
      { id: 'aud2', kind: 'audio', dataUrl: 'data:audio/wav;base64,EEE' },
      { id: 'skipAudioMismatch', kind: 'audio', dataUrl: 'data:image/png;base64,AAA' },
      { id: 'img1', kind: 'image', dataUrl: 'data:image/jpg;base64,FFF' },
      { id: 'zeroSize', kind: 'image', dataUrl: 'data:image/jpeg;base64,DDD', width: 0, height: -5, size: Number.POSITIVE_INFINITY },
      { id: 'skipVideo', kind: 'video', dataUrl: 'data:image/png;base64,AAA' },
      'junk',
      null,
    ],
  }).assets;

  assert.equal(assets.length, 6);
  assert.equal(new Set(assets.map((asset) => asset.id)).size, assets.length);

  const img1 = assets.find((asset) => asset.id === 'img1');
  assert.ok(img1);
  assert.deepEqual(img1, {
    id: 'img1',
    name: '图片',
    kind: 'image',
    mime: 'image/png',
    dataUrl: 'data:image/png;base64,AAA',
    width: 120,
    height: 80,
    size: 1024,
  });

  const svgAsset = assets.find((asset) => asset.dataUrl.includes('svg'));
  assert.ok(svgAsset);
  assert.equal(svgAsset.name, '资源');
  assert.equal(svgAsset.mime, 'image/svg+xml');
  assert.equal('width' in svgAsset, false);
  assert.equal('height' in svgAsset, false);

  const aud1 = assets.find((asset) => asset.id === 'aud1');
  assert.ok(aud1);
  assert.deepEqual(aud1, {
    id: 'aud1',
    name: '旁白',
    kind: 'audio',
    mime: 'audio/mpeg',
    dataUrl: 'data:audio/mpeg;base64,BBB',
    size: 512,
  });

  const aud2 = assets.find((asset) => asset.dataUrl.includes('wav'));
  assert.ok(aud2);
  assert.equal(aud2.name, '音频');
  assert.equal(aud2.mime, 'audio/wav');
  assert.equal('size' in aud2, false);

  const dupImage = assets.find((asset) => asset.dataUrl.endsWith('FFF'));
  assert.ok(dupImage);
  assert.match(dupImage.id, /^as_/);
  assert.notEqual(dupImage.id, 'img1');

  const zeroSize = assets.find((asset) => asset.dataUrl.includes('jpeg'));
  assert.ok(zeroSize);
  assert.equal('width' in zeroSize, false);
  assert.equal('height' in zeroSize, false);
  assert.equal('size' in zeroSize, false);
});

test('变量名称清洗非法字符、跳过空名与重名并转换初始值', () => {
  const project = normalizeProject({
    pages: [],
    variables: [
      { name: ' score ', initial: 5 },
      { name: '得分' },
      { name: '坏 名!@#' },
      { name: 'score', initial: '1' },
      { name: '__x-1', initial: false },
      null,
      { name: '!!!' },
      { name: 123 },
    ],
  });
  assert.deepEqual(
    project.variables.map((variable) => ({ name: variable.name, initial: variable.initial })),
    [
      { name: 'score', initial: '5' },
      { name: '得分', initial: '' },
      { name: '坏名', initial: '' },
      { name: '__x-1', initial: 'false' },
    ],
  );
  for (const variable of project.variables) assert.match(variable.id, /^v_/);
  assert.equal(new Set(project.variables.map((variable) => variable.id)).size, 4);
  assert.deepEqual(normalizeProject({ pages: [], variables: 'bad' }).variables, []);
});

test('normalizeNodes 过滤非法节点、裁剪 ID 并在分组内保持全局唯一', () => {
  assert.deepEqual(normalizeNodes('bad'), []);
  assert.deepEqual(normalizeNodes({}), []);
  assert.deepEqual(normalizeNodes([null, 1, {}, { type: 'unknown' }, 'x']), []);

  const nodes = normalizeNodes([
    { type: 'unknown', id: 'x' },
    {
      type: 'group',
      id: 'g1',
      children: [
        { type: 'text', id: 'g1' },
        { type: 'shape', id: 'c1' },
        { type: 'nope' },
        null,
        { type: 'group', id: 'nested', children: [{ type: 'text', id: 'nested' }] },
      ],
    },
    { type: 'text', id: 'g1' },
    { type: 'shape', id: '  c1  ' },
    null,
    'x',
    {},
  ]);

  assert.equal(nodes.length, 3);
  const group = nodeOfType(nodes, 'group');
  assert.equal(group.id, 'g1');
  assert.equal(group.children.length, 3);
  assert.deepEqual(group.children.map((child) => child.type), ['text', 'shape', 'group']);
  const childText = group.children[0];
  const childShape = group.children[1];
  assert.equal(childText.type, 'text');
  assert.match(childText.id, /^n_/);
  assert.equal(childText.name, '文本');
  assert.equal(childShape.type, 'shape');
  assert.equal(childShape.id, 'c1');
  const nested = group.children.find((child): child is NodeOf<'group'> => child.type === 'group');
  assert.ok(nested);
  assert.equal(nested.id, 'nested');
  assert.equal(nested.children.length, 1);
  assert.match(nested.children[0].id, /^n_/);

  const topText = nodes[1];
  const topShape = nodes[2];
  assert.equal(topText.type, 'text');
  assert.match(topText.id, /^n_/);
  assert.equal(topShape.type, 'shape');
  assert.match(topShape.id, /^n_/);

  const ids = [
    ...nodes.map((node) => node.id),
    ...group.children.map((child) => child.id),
    nested.children[0].id,
  ];
  assert.equal(new Set(ids).size, ids.length);

  const trimmed = normalizeNodes([
    { type: 'text', id: '  keep  ' },
    { type: 'text', id: '   ' },
  ]);
  assert.equal(trimmed[0].id, 'keep');
  assert.match(trimmed[1].id, /^n_/);
});

test('节点通用字段裁剪数值、剔除未知字段并回退非法枚举', () => {
  const node = nodeOfType(
    normalizeNodes([
      {
        type: 'text',
        id: ' t1 ',
        name: '  标题  ',
        x: '12.5',
        y: -30,
        width: 1,
        height: 99999,
        rotation: -99999,
        scaleX: 0,
        scaleY: 1000,
        skewX: 100,
        skewY: -100,
        opacity: 5,
        visible: 'yes',
        locked: 1,
        blendMode: 'screen',
        unknownField: 'drop',
        shadow: { enabled: 1, color: '#ABC', blur: -5, offsetX: 500, offsetY: -500, opacity: 5 },
        filters: { blur: 999, brightness: 9, saturation: -1, hue: 500 },
      },
    ]),
    'text',
  );
  assert.equal(node.id, 't1');
  assert.equal(node.name, '标题');
  assert.equal(node.x, 12.5);
  assert.equal(node.y, -30);
  assert.equal(node.width, 1);
  assert.equal(node.height, 30000);
  assert.equal(node.rotation, -36000);
  assert.equal(node.scaleX, 0.01);
  assert.equal(node.scaleY, 100);
  assert.equal(node.skewX, 89);
  assert.equal(node.skewY, -89);
  assert.equal(node.opacity, 1);
  assert.equal(node.visible, true);
  assert.equal(node.locked, false);
  assert.equal(node.blendMode, 'screen');
  assert.equal('unknownField' in node, false);
  assert.deepEqual(node.shadow, {
    enabled: false,
    color: '#aabbcc',
    blur: 0,
    offsetX: 200,
    offsetY: -200,
    opacity: 1,
  });
  assert.deepEqual(node.filters, { blur: 100, brightness: 5, saturation: 0, hue: 360 });

  const image = nodeOfType(normalizeNodes([{ type: 'image', opacity: -1, blendMode: 'overlay' }]), 'image');
  assert.equal(image.opacity, 0);
  assert.equal(image.blendMode, 'overlay');
  assert.equal(image.name, '图片');
  assert.equal(image.fit, 'cover');
  assert.equal(image.radius, 20);
  assert.equal(image.assetId, '');
  assert.equal(image.shadow.enabled, false);
  assert.equal(image.shadow.blur, 18);
  assert.equal(image.shadow.offsetY, 8);
  assert.equal(image.shadow.opacity, 0.2);
  assert.equal(image.shadow.color.toLowerCase(), '#0f172a');
  assert.deepEqual(image.filters, { blur: 0, brightness: 1, saturation: 1, hue: 0 });
  assert.equal(image.border.color.toLowerCase(), '#ffffff');
  assert.equal(image.border.width, 0);
  assert.equal(image.border.opacity, 1);

  const goodIcon = nodeOfType(
    normalizeNodes([
      { type: 'icon', icon: 'star', color: '#ABC', strokeWidth: 0.1, radius: 5000, background: { color: '#DEF' } },
    ]),
    'icon',
  );
  assert.equal(goodIcon.icon, 'star');
  assert.equal(goodIcon.color, '#aabbcc');
  assert.equal(goodIcon.strokeWidth, 0.5);
  assert.equal(goodIcon.radius, 2000);
  assert.equal(goodIcon.background.type, 'none');
  assert.equal(goodIcon.background.color, '#ddeeff');
  assert.equal(goodIcon.background.color2.toLowerCase(), '#5fd3c4');
  assert.equal(goodIcon.background.angle, 135);
  assert.equal(goodIcon.background.opacity, 1);

  const badIcon = nodeOfType(
    normalizeNodes([
      { type: 'icon', icon: 'not-an-icon', color: '#ABC', strokeWidth: 99, radius: -1, background: { color: '#DEF' } },
    ]),
    'icon',
  );
  assert.equal(badIcon.icon, 'sparkles');
  assert.equal(badIcon.strokeWidth, 6);
  assert.equal(badIcon.radius, 0);
  assert.equal(badIcon.background.color, '#ddeeff');
});

test('文本节点样式范围限制、背景属性与计数器规范化', () => {
  const node = nodeOfType(
    normalizeNodes([
      {
        type: 'text',
        name: '  标题  ',
        x: '120',
        y: -30,
        style: {
          fontSize: 2,
          lineHeight: 9,
          letterSpacing: -100,
          fontWeight: 1000,
          strokeWidth: 99,
          color: '#ABC',
          strokeColor: '#DEF',
          align: 'justify',
          valign: 'middle',
          fontFamily: 123,
          wrap: 0,
          italic: 1,
        },
        padding: 500,
        radius: 999,
        background: { type: 'linear', color: '#FF0000', color2: '#00FF00', angle: -5, opacity: 5 },
        counter: { from: '10', to: 200, decimals: 3.7, separator: 'x', prefix: 7, suffix: '条' },
        extra: true,
      },
    ]),
    'text',
  );
  assert.equal(node.name, '标题');
  assert.equal(node.x, 120);
  assert.equal(node.y, -30);
  assert.equal(node.style.fontSize, 6);
  assert.equal(node.style.lineHeight, 4);
  assert.equal(node.style.letterSpacing, -20);
  assert.equal(node.style.fontWeight, 900);
  assert.equal(node.style.strokeWidth, 40);
  assert.equal(node.style.color, '#aabbcc');
  assert.equal(node.style.strokeColor, '#ddeeff');
  assert.equal(node.style.align, 'left');
  assert.equal(node.style.valign, 'middle');
  assert.equal(node.style.fontFamily, DEFAULT_FONT);
  assert.equal(node.style.wrap, true);
  assert.equal(node.style.italic, false);
  assert.equal(node.padding, 200);
  assert.equal(node.radius, 400);
  assert.deepEqual(node.background, {
    type: 'linear',
    color: '#ff0000',
    color2: '#00ff00',
    angle: 0,
    opacity: 1,
  });
  assert.deepEqual(node.counter, {
    from: 10,
    to: 200,
    decimals: 4,
    separator: true,
    prefix: '',
    suffix: '条',
  });
  assert.equal('extra' in node, false);

  const textNodes = normalizeNodes([
    { type: 'text' },
    { type: 'text', counter: null },
    { type: 'text', counter: { decimals: 99.2 } },
  ]);
  const defaults = nodeOfType([textNodes[0]], 'text');
  assert.equal(defaults.name, '文本');
  assert.equal(defaults.style.fontSize, 40);
  assert.equal(defaults.style.lineHeight, 1.4);
  assert.equal(defaults.style.letterSpacing, 0);
  assert.equal(defaults.style.fontWeight, 600);
  assert.equal(defaults.style.align, 'left');
  assert.equal(defaults.style.valign, 'top');
  assert.equal(defaults.style.wrap, true);
  assert.equal(defaults.style.italic, false);
  assert.equal(defaults.style.color.toLowerCase(), '#16211f');
  assert.equal(defaults.padding, 4);
  assert.equal(defaults.radius, 12);
  assert.equal(defaults.counter, null);
  assert.equal(defaults.background.type, 'none');
  assert.equal(defaults.background.color.toLowerCase(), '#ffffff');

  const nullCounter = nodeOfType([textNodes[1]], 'text');
  assert.equal(nullCounter.counter, null);
  const decimalCounter = nodeOfType([textNodes[2]], 'text');
  assert.deepEqual(decimalCounter.counter, {
    from: 0,
    to: 100,
    decimals: 6,
    separator: true,
    prefix: '',
    suffix: '',
  });
});

test('形状节点枚举、边数、内半径与箭头默认值规范化', () => {
  const [star, arrow, invalid, arrowNoEnd] = normalizeNodes([
    {
      type: 'shape',
      shape: 'star',
      sides: 2,
      innerRadius: 0,
      radius: -1,
      fill: { type: 'solid', color: '#abc', opacity: 5, angle: 720 },
      stroke: { color: '#def', width: 999 },
      arrowStart: 1,
      arrowEnd: 'yes',
    },
    { type: 'shape', shape: 'arrow', sides: 6.6, innerRadius: 2, radius: 9999 },
    { type: 'shape', shape: 'hexagon' },
    { type: 'shape', shape: 'arrow', arrowEnd: false },
  ]).filter((node): node is NodeOf<'shape'> => node.type === 'shape');

  assert.equal(star.name, '形状');
  assert.equal(star.shape, 'star');
  assert.equal(star.sides, 3);
  assert.equal(star.innerRadius, 0.1);
  assert.equal(star.radius, 0);
  assert.equal(star.fill.type, 'solid');
  assert.equal(star.fill.color, '#aabbcc');
  assert.equal(star.fill.color2.toLowerCase(), '#5fd3c4');
  assert.equal(star.fill.angle, 360);
  assert.equal(star.fill.opacity, 1);
  assert.equal(star.stroke.color, '#ddeeff');
  assert.equal(star.stroke.width, 200);
  assert.equal(star.stroke.opacity, 1);
  assert.equal(star.arrowStart, false);
  assert.equal(star.arrowEnd, false);

  assert.equal(arrow.shape, 'arrow');
  assert.equal(arrow.sides, 7);
  assert.equal(arrow.innerRadius, 0.95);
  assert.equal(arrow.radius, 2000);
  assert.equal(arrow.arrowStart, false);
  assert.equal(arrow.arrowEnd, true);

  assert.equal(invalid.shape, 'rect');
  assert.equal(invalid.sides, 6);
  assert.equal(invalid.innerRadius, 0.45);
  assert.equal(invalid.radius, 0);
  assert.equal(invalid.arrowEnd, false);
  assert.equal(invalid.fill.type, 'solid');
  assert.equal(invalid.fill.color.toLowerCase(), '#1d5c54');
  assert.equal(invalid.fill.color2.toLowerCase(), '#5fd3c4');
  assert.equal(invalid.fill.angle, 135);
  assert.equal(invalid.fill.opacity, 1);
  assert.equal(invalid.stroke.color.toLowerCase(), '#16211f');
  assert.equal(invalid.stroke.width, 0);
  assert.equal(invalid.stroke.opacity, 1);

  assert.equal(arrowNoEnd.arrowEnd, false);
});

test('按钮节点样式、默认边框色、图标白名单与悬停枚举规范化', () => {
  const [primary, fallback] = normalizeNodes([
    {
      type: 'button',
      label: '提交',
      icon: 'check',
      iconPosition: 'right',
      hoverEffect: 'glow',
      style: {
        background: '#ABC',
        hoverBackground: '#123',
        textColor: '#fff',
        fontSize: 4,
        fontWeight: 1000,
        radius: 999,
        borderWidth: 99,
        paddingX: 999,
      },
    },
    { type: 'button', label: 123, icon: 'does-not-exist', style: { background: 'not-hex', fontSize: 999 } },
  ]).filter((node): node is NodeOf<'button'> => node.type === 'button');

  assert.equal(primary.label, '提交');
  assert.equal(primary.icon, 'check');
  assert.equal(primary.iconPosition, 'right');
  assert.equal(primary.hoverEffect, 'glow');
  assert.deepEqual(primary.style, {
    background: '#aabbcc',
    hoverBackground: '#112233',
    textColor: '#ffffff',
    borderColor: '#aabbcc',
    fontSize: 8,
    fontWeight: 900,
    radius: 500,
    borderWidth: 40,
    paddingX: 200,
  });

  assert.equal(fallback.label, '按钮文字');
  assert.equal(fallback.icon, '');
  assert.equal(fallback.iconPosition, 'left');
  assert.equal(fallback.hoverEffect, 'lift');
  assert.equal(fallback.style.background.toLowerCase(), '#1d5c54');
  assert.equal(fallback.style.borderColor.toLowerCase(), '#1d5c54');
  assert.equal(fallback.style.hoverBackground.toLowerCase(), '#26786d');
  assert.equal(fallback.style.textColor.toLowerCase(), '#ffffff');
  assert.equal(fallback.style.fontSize, 160);
  assert.equal(fallback.style.fontWeight, 600);
  assert.equal(fallback.style.radius, 14);
  assert.equal(fallback.style.borderWidth, 0);
  assert.equal(fallback.style.paddingX, 22);
});

test('图表节点系列、坐标轴与选项规范化', () => {
  const [chart, chartDefault] = normalizeNodes([
    {
      type: 'chart',
      chartType: 'donut',
      title: 123,
      categories: ['A', 2, null],
      series: [
        { name: 'S1', values: ['1', 2, 'x'], color: '#ABC' },
        { values: [3], color: 'not-hex' },
        'skip',
      ],
      options: {
        palette: ['#ABC', 'not-hex'],
        showLegend: false,
        showValues: false,
        showGrid: 0,
        showAxis: 'x',
        yMin: 0,
        yMax: '50',
        smooth: 0,
        valuePrefix: '¥',
        fontSize: 2,
        titleSize: 999,
        titleColor: '#ABC',
        textColor: '#DEF',
        axisColor: '#123',
        gridColor: '#456',
        barRadius: 999,
        donutInner: 1,
        background: '#abc',
        radius: 9999,
        padding: 999,
        legendPosition: 'left',
      },
    },
    { type: 'chart' },
  ]).filter((node): node is NodeOf<'chart'> => node.type === 'chart');

  assert.equal(chart.chartType, 'donut');
  assert.equal(chart.title, '数据图表');
  assert.deepEqual(chart.categories, ['A', '2', '']);
  assert.deepEqual(chart.series, [
    { name: 'S1', values: [1, 2, 0], color: '#aabbcc' },
    { name: '系列 2', values: [3], color: '' },
  ]);
  const options = chart.options;
  assert.deepEqual(options.palette.map((color) => color.toLowerCase()), ['#aabbcc', '#1d5c54']);
  assert.equal(options.showLegend, false);
  assert.equal(options.showValues, false);
  assert.equal(options.showGrid, true);
  assert.equal(options.showAxis, true);
  assert.equal(options.yMin, 0);
  assert.equal(options.yMax, null);
  assert.equal(options.smooth, true);
  assert.equal(options.valuePrefix, '¥');
  assert.equal(options.valueSuffix, '');
  assert.equal(options.fontSize, 8);
  assert.equal(options.titleSize, 120);
  assert.equal(options.titleColor, '#aabbcc');
  assert.equal(options.textColor, '#ddeeff');
  assert.equal(options.axisColor, '#112233');
  assert.equal(options.gridColor, '#445566');
  assert.equal(options.barRadius, 80);
  assert.equal(options.donutInner, 0.85);
  assert.equal(options.background, '#aabbcc');
  assert.equal(options.radius, 500);
  assert.equal(options.padding, 200);
  assert.equal(options.legendPosition, 'top');

  assert.equal(chartDefault.chartType, 'bar');
  assert.equal(chartDefault.title, '数据图表');
  assert.deepEqual(chartDefault.categories, ['一季度', '二季度', '三季度', '四季度']);
  assert.deepEqual(chartDefault.series, [{ name: '系列一', values: [42, 58, 65, 86], color: '' }]);
  assert.deepEqual(chartDefault.options.palette, CHART_PALETTE);
  assert.equal(chartDefault.options.showLegend, true);
  assert.equal(chartDefault.options.showValues, true);
  assert.equal(chartDefault.options.showGrid, true);
  assert.equal(chartDefault.options.showAxis, true);
  assert.equal(chartDefault.options.yMin, null);
  assert.equal(chartDefault.options.yMax, null);
  assert.equal(chartDefault.options.smooth, true);
  assert.equal(chartDefault.options.valuePrefix, '');
  assert.equal(chartDefault.options.valueSuffix, '');
  assert.equal(chartDefault.options.fontSize, 18);
  assert.equal(chartDefault.options.titleSize, 24);
  assert.equal(chartDefault.options.titleColor.toLowerCase(), '#16211f');
  assert.equal(chartDefault.options.textColor.toLowerCase(), '#5b6b67');
  assert.equal(chartDefault.options.axisColor.toLowerCase(), '#cbd7d3');
  assert.equal(chartDefault.options.gridColor.toLowerCase(), '#e5edea');
  assert.equal(chartDefault.options.barRadius, 8);
  assert.equal(chartDefault.options.donutInner, 0.58);
  assert.equal(chartDefault.options.background, '');
  assert.equal(chartDefault.options.radius, 24);
  assert.equal(chartDefault.options.padding, 28);
  assert.equal(chartDefault.options.legendPosition, 'top');
});

test('表格节点行列、列权重与样式规范化', () => {
  const [table, partial] = normalizeNodes([
    {
      type: 'table',
      columns: ['名称', '数值'],
      rows: [['a', 1, null], 'bad', ['b']],
      columnWeights: [0.1, 99],
      style: {
        headerBg: '#ABC',
        headerColor: '#fff',
        rowBg: '#123',
        altRowBg: '#456',
        borderColor: '#789',
        textColor: '#abc',
        borderWidth: 99,
        fontSize: 2,
        headerFontSize: 999,
        paddingX: 999,
        rowHeight: 1,
        headerHeight: 999,
        radius: 999,
        align: 'right',
      },
    },
    { type: 'table', columns: ['A', 'B', 'C'], columnWeights: [2] },
  ]).filter((node): node is NodeOf<'table'> => node.type === 'table');

  assert.deepEqual(table.columns, ['名称', '数值']);
  assert.deepEqual(table.rows, [['a', '1', ''], [], ['b']]);
  assert.deepEqual(table.columnWeights, [0.2, 10]);
  assert.deepEqual(table.style, {
    headerBg: '#aabbcc',
    headerColor: '#ffffff',
    rowBg: '#112233',
    altRowBg: '#445566',
    borderColor: '#778899',
    textColor: '#aabbcc',
    borderWidth: 10,
    fontSize: 8,
    headerFontSize: 64,
    paddingX: 100,
    rowHeight: 24,
    headerHeight: 200,
    radius: 200,
    align: 'right',
  });

  assert.deepEqual(partial.columns, ['A', 'B', 'C']);
  assert.deepEqual(partial.rows, []);
  assert.deepEqual(partial.columnWeights, [2, 1, 1]);
  assert.equal(partial.style.align, 'left');
  assert.equal(partial.style.fontSize, 18);
  assert.equal(partial.style.rowHeight, 52);
});

test('进度条、热点与翻转卡片字段范围及默认值规范化', () => {
  const [progressA, progressB] = normalizeNodes([
    {
      type: 'progress',
      value: 150,
      orientation: 'vertical',
      trackColor: '#ABC',
      fillColor: '#DEF',
      fillColor2: '#123',
      radius: 999,
      showLabel: 0,
      labelColor: '#456',
      fontSize: 999,
      labelPosition: 'inside',
    },
    { type: 'progress', value: -5, orientation: 'diagonal', showLabel: false, fontSize: 2, labelPosition: 'top' },
  ]).filter((node): node is NodeOf<'progress'> => node.type === 'progress');

  assert.equal(progressA.value, 100);
  assert.equal(progressA.orientation, 'vertical');
  assert.equal(progressA.trackColor, '#aabbcc');
  assert.equal(progressA.fillColor, '#ddeeff');
  assert.equal(progressA.fillColor2, '#112233');
  assert.equal(progressA.radius, 100);
  assert.equal(progressA.showLabel, true);
  assert.equal(progressA.labelColor, '#445566');
  assert.equal(progressA.fontSize, 120);
  assert.equal(progressA.labelPosition, 'inside');

  assert.equal(progressB.value, 0);
  assert.equal(progressB.orientation, 'horizontal');
  assert.equal(progressB.showLabel, false);
  assert.equal(progressB.fontSize, 8);
  assert.equal(progressB.radius, 14);
  assert.equal(progressB.labelPosition, 'top');

  const [hotspotA, hotspotB] = normalizeNodes([
    {
      type: 'hotspot',
      label: 123,
      tip: '说明',
      color: '#ABC',
      labelColor: '#DEF',
      labelPosition: 'left',
      pulse: 0,
      tipWidth: 999,
    },
    { type: 'hotspot', label: '热点一', tipWidth: 10, pulse: true },
  ]).filter((node): node is NodeOf<'hotspot'> => node.type === 'hotspot');

  assert.equal(hotspotA.label, '点击查看');
  assert.equal(hotspotA.tip, '说明');
  assert.equal(hotspotA.color, '#aabbcc');
  assert.equal(hotspotA.labelColor, '#ddeeff');
  assert.equal(hotspotA.labelPosition, 'left');
  assert.equal(hotspotA.pulse, true);
  assert.equal(hotspotA.tipWidth, 800);

  assert.equal(hotspotB.label, '热点一');
  assert.equal(hotspotB.tip, '');
  assert.equal(hotspotB.labelPosition, 'right');
  assert.equal(hotspotB.pulse, true);
  assert.equal(hotspotB.tipWidth, 120);
  assert.equal(hotspotB.color.toLowerCase(), '#ff7a59');

  const [flipCustom, flipDefault] = normalizeNodes([
    {
      type: 'flipCard',
      front: { title: '正面', body: '正文', background: '#ABC', color: '#123', accent: '#DEF' },
      back: { title: '背面' },
      radius: 999,
      titleSize: 999,
      bodySize: 2,
      hint: '翻转',
    },
    { type: 'flipCard' },
  ]).filter((node): node is NodeOf<'flipCard'> => node.type === 'flipCard');

  assert.deepEqual(flipCustom.front, {
    title: '正面',
    body: '正文',
    background: '#aabbcc',
    color: '#112233',
    accent: '#ddeeff',
  });
  assert.equal(flipCustom.back.title, '背面');
  assert.ok(flipCustom.back.body.length > 0);
  assert.equal(flipCustom.back.background, '#1d5c54');
  assert.equal(flipCustom.back.color, '#ffffff');
  assert.equal(flipCustom.back.accent, '#f4b740');
  assert.equal(flipCustom.radius, 500);
  assert.equal(flipCustom.titleSize, 120);
  assert.equal(flipCustom.bodySize, 8);
  assert.equal(flipCustom.hint, '翻转');

  assert.deepEqual(flipDefault.front, {
    title: '核心概念',
    body: '点击卡片查看背面的解释内容',
    background: '#ffffff',
    color: '#16211f',
    accent: '#1d5c54',
  });
  assert.deepEqual(flipDefault.back, {
    title: '解释说明',
    body: '在右侧属性面板中编辑卡片正面与背面的文字和配色',
    background: '#1d5c54',
    color: '#ffffff',
    accent: '#f4b740',
  });
  assert.equal(flipDefault.radius, 22);
  assert.equal(flipDefault.titleSize, 28);
  assert.equal(flipDefault.bodySize, 18);
  assert.equal(flipDefault.hint, '点击翻转');
});

test('计时器与粒子特效的枚举、范围与默认值规范化', () => {
  const [timerA, timerB] = normalizeNodes([
    {
      type: 'timer',
      mode: 'stopwatch',
      duration: 0,
      autoStart: 'yes',
      showControls: 0,
      finishedText: 99,
      style: { color: '#ABC', bg: '#DEF', borderColor: '#123', accent: '#456', fontSize: 999, radius: 999 },
    },
    { type: 'timer', mode: 'egg', duration: 999999, style: { fontSize: 2, radius: -1 } },
  ]).filter((node): node is NodeOf<'timer'> => node.type === 'timer');

  assert.equal(timerA.mode, 'stopwatch');
  assert.equal(timerA.duration, 1);
  assert.equal(timerA.autoStart, false);
  assert.equal(timerA.showControls, true);
  assert.equal(timerA.finishedText, '时间到！');
  assert.deepEqual(timerA.style, {
    color: '#aabbcc',
    bg: '#ddeeff',
    borderColor: '#112233',
    accent: '#445566',
    fontSize: 200,
    radius: 300,
  });

  assert.equal(timerB.mode, 'countdown');
  assert.equal(timerB.duration, 359999);
  assert.equal(timerB.autoStart, false);
  assert.equal(timerB.showControls, true);
  assert.equal(timerB.finishedText, '时间到！');
  assert.equal(timerB.style.fontSize, 10);
  assert.equal(timerB.style.radius, 0);
  assert.equal(timerB.style.color.toLowerCase(), '#16211f');
  assert.equal(timerB.style.bg.toLowerCase(), '#ffffff');
  assert.equal(timerB.style.borderColor.toLowerCase(), '#dce6e3');
  assert.equal(timerB.style.accent.toLowerCase(), '#1d5c54');

  const [effectA, effectB, effectDefault] = normalizeNodes([
    { type: 'effect', kind: 'snow', colors: ['#ABC', 'not-hex'], count: 6.6, speed: 99, size: 0, loop: 1, autoPlay: false },
    { type: 'effect', kind: 'laser', count: 1, speed: 0, size: 99 },
    { type: 'effect' },
  ]).filter((node): node is NodeOf<'effect'> => node.type === 'effect');

  assert.equal(effectA.kind, 'snow');
  assert.equal(effectA.colors[0], '#aabbcc');
  assert.equal(effectA.colors[1].toLowerCase(), '#f4b740');
  assert.equal(effectA.count, 7);
  assert.equal(effectA.speed, 5);
  assert.equal(effectA.size, 0.2);
  assert.equal(effectA.loop, false);
  assert.equal(effectA.autoPlay, false);

  const defaultColors = ['#f4b740', '#ff7a59', '#5fd3c4', '#2457f5', '#ffffff'];
  assert.equal(effectB.kind, 'confetti');
  assert.deepEqual(effectB.colors, defaultColors);
  assert.equal(effectB.count, 4);
  assert.equal(effectB.speed, 0.1);
  assert.equal(effectB.size, 5);
  assert.equal(effectB.loop, false);
  assert.equal(effectB.autoPlay, true);

  assert.equal(effectDefault.kind, 'confetti');
  assert.deepEqual(effectDefault.colors, defaultColors);
  assert.equal(effectDefault.count, 70);
  assert.equal(effectDefault.speed, 1);
  assert.equal(effectDefault.size, 1);
  assert.equal(effectDefault.loop, false);
  assert.equal(effectDefault.autoPlay, true);
});

test('选择题与标签页子项去重、默认项与样式限制规范化', () => {
  const [quiz, quizDefault] = normalizeNodes([
    {
      type: 'quizChoice',
      prefix: 'Q',
      question: '题',
      multi: 1,
      checkMode: 'submit',
      explanation: '解',
      correctText: 1,
      wrongText: '错',
      variableName: '  ans  ',
      options: [
        { id: 'o1', text: 'A', correct: 1 },
        { id: 'o1', text: 'B', correct: true },
        { id: 'o2' },
        null,
        'x',
      ],
      style: { fontSize: 2, questionSize: 999, radius: 999, accent: '#ABC' },
    },
    { type: 'quizChoice' },
  ]).filter((node): node is NodeOf<'quizChoice'> => node.type === 'quizChoice');

  assert.equal(quiz.prefix, 'Q');
  assert.equal(quiz.question, '题');
  assert.equal(quiz.multi, false);
  assert.equal(quiz.checkMode, 'submit');
  assert.equal(quiz.explanation, '解');
  assert.equal(quiz.correctText, '回答正确！');
  assert.equal(quiz.wrongText, '错');
  assert.equal(quiz.variableName, 'ans');
  assert.equal(quiz.options.length, 3);
  assert.deepEqual(quiz.options[0], { id: 'o1', text: 'A', correct: false });
  assert.match(quiz.options[1].id, /^opt_/);
  assert.notEqual(quiz.options[1].id, 'o1');
  assert.equal(quiz.options[1].text, 'B');
  assert.equal(quiz.options[1].correct, true);
  assert.deepEqual(quiz.options[2], { id: 'o2', text: '', correct: false });
  assert.equal(quiz.style.fontSize, 8);
  assert.equal(quiz.style.questionSize, 100);
  assert.equal(quiz.style.radius, 200);
  assert.equal(quiz.style.accent, '#aabbcc');

  assert.equal(quizDefault.prefix, '');
  assert.equal(quizDefault.question, '');
  assert.equal(quizDefault.multi, false);
  assert.equal(quizDefault.checkMode, 'instant');
  assert.equal(quizDefault.explanation, '');
  assert.equal(quizDefault.correctText, '回答正确！');
  assert.equal(quizDefault.wrongText, '再想一想。');
  assert.equal(quizDefault.variableName, '');
  assert.equal(quizDefault.style.fontSize, 20);
  assert.equal(quizDefault.style.questionSize, 26);
  assert.equal(quizDefault.style.radius, 14);
  assert.equal(quizDefault.options.length, 4);
  assert.deepEqual(quizDefault.options.map((option) => option.text), ['选项 A', '选项 B', '选项 C', '选项 D']);
  assert.equal(new Set(quizDefault.options.map((option) => option.id)).size, 4);

  const [customTabs, defaultTabs] = normalizeNodes([
    {
      type: 'tabs',
      items: [
        { id: 't1', label: '一', title: 'T1', body: 'B1', icon: 'star' },
        { id: 't1', icon: 'nope' },
        5,
      ],
      activeIndex: 99,
      layout: 'left',
      style: { tabRadius: 999, cardRadius: 999, fontSize: 2, titleSize: 999, tabSize: 2, accent: '#ABC' },
    },
    { type: 'tabs', activeIndex: -5 },
  ]).filter((node): node is NodeOf<'tabs'> => node.type === 'tabs');

  assert.equal(customTabs.items.length, 2);
  assert.deepEqual(customTabs.items[0], { id: 't1', label: '一', title: 'T1', body: 'B1', icon: 'star' });
  assert.match(customTabs.items[1].id, /^tab_/);
  assert.notEqual(customTabs.items[1].id, 't1');
  assert.equal(customTabs.items[1].label, '标签');
  assert.equal(customTabs.items[1].title, '');
  assert.equal(customTabs.items[1].body, '');
  assert.equal(customTabs.items[1].icon, 'sparkles');
  assert.equal(customTabs.activeIndex, 1);
  assert.equal(customTabs.layout, 'left');
  assert.equal(customTabs.style.tabRadius, 100);
  assert.equal(customTabs.style.cardRadius, 200);
  assert.equal(customTabs.style.fontSize, 8);
  assert.equal(customTabs.style.titleSize, 100);
  assert.equal(customTabs.style.tabSize, 8);
  assert.equal(customTabs.style.accent, '#aabbcc');

  assert.equal(defaultTabs.items.length, 3);
  assert.deepEqual(defaultTabs.items.map((item) => item.label), ['概览', '能力', '总结']);
  assert.deepEqual(defaultTabs.items.map((item) => item.icon), ['sparkles', 'target', 'layers']);
  assert.equal(new Set(defaultTabs.items.map((item) => item.id)).size, 3);
  assert.equal(defaultTabs.activeIndex, 0);
  assert.equal(defaultTabs.layout, 'top');
});

test('normalizeAnimations 片段字段、预设白名单与数值限制', () => {
  assert.deepEqual(normalizeAnimations(null), []);
  assert.deepEqual(normalizeAnimations({}), []);
  assert.deepEqual(normalizeAnimations(['bad', null, 42]), []);

  const clips = normalizeAnimations([
    {
      id: 'dup',
      name: '淡入',
      presetId: 'fadeIn',
      trigger: 'click',
      startMode: 'afterPrev',
      delay: -50,
      duration: 5,
      easing: 'easeOutElastic',
      repeat: 2000,
      yoyo: 1,
      enabled: 0,
    },
    {
      id: 'dup',
      presetId: 'not-a-preset',
      trigger: 'pageEnter',
      startMode: 'later',
      delay: 9999999,
      duration: 9999999,
      easing: 'bogus',
      repeat: 2.9,
    },
    { id: 'neg', repeat: -2 },
    { id: 'neg2', repeat: -0.2, name: 123 },
    {},
  ]);

  assert.equal(clips.length, 5);
  assert.equal(new Set(clips.map((clip) => clip.id)).size, 5);
  const [fade, second, neg, neg2, blank] = clips;

  assert.equal(fade.id, 'dup');
  assert.equal(fade.name, '淡入');
  assert.equal(fade.presetId, 'fadeIn');
  assert.equal(fade.trigger, 'click');
  assert.equal(fade.startMode, 'afterPrev');
  assert.equal(fade.delay, 0);
  assert.equal(fade.duration, 16);
  assert.equal(fade.easing, 'easeOutElastic');
  assert.equal(fade.repeat, 999);
  assert.equal(fade.yoyo, false);
  assert.equal(fade.enabled, true);
  assert.deepEqual(fade.keyframes, [
    { time: 0, props: { opacity: 0 } },
    { time: 1, props: { opacity: 1 } },
  ]);

  assert.match(second.id, /^a_/);
  assert.notEqual(second.id, 'dup');
  assert.equal(second.name, '动画');
  assert.equal('presetId' in second, false);
  assert.equal(second.trigger, 'enter');
  assert.equal(second.startMode, 'delay');
  assert.equal(second.delay, 600000);
  assert.equal(second.duration, 600000);
  assert.equal(second.easing, 'easeOutCubic');
  assert.equal(second.repeat, 2);
  assert.equal(second.yoyo, false);
  assert.equal(second.enabled, true);

  assert.equal(neg.id, 'neg');
  assert.equal(neg.repeat, -1);
  assert.equal(neg2.id, 'neg2');
  assert.equal(neg2.repeat, -1);
  assert.equal(neg2.name, '动画');

  assert.match(blank.id, /^a_/);
  assert.equal(blank.name, '动画');
  assert.equal(blank.trigger, 'enter');
  assert.equal(blank.startMode, 'delay');
  assert.equal(blank.delay, 0);
  assert.equal(blank.duration, 500);
  assert.equal(blank.easing, 'easeOutCubic');
  assert.equal(blank.repeat, 0);
  assert.equal('presetId' in blank, false);
  assert.deepEqual(blank.keyframes, [
    { time: 0, props: { opacity: 0 } },
    { time: 1, props: { opacity: 1 } },
  ]);
});

test('normalizeAnimations 关键帧排序、属性白名单与单帧补齐', () => {
  const [sorted, single, fallback] = normalizeAnimations([
    {
      keyframes: [
        {
          time: 2,
          props: {
            opacity: 5,
            wipe: -2,
            countProgress: 0.4,
            progress: 1.5,
            blur: -3,
            scaleX: -2,
            scaleY: 1.5,
            brightness: 9,
            saturation: 0,
            hue: 45,
            rotation: 30,
            skewX: -10,
            skewY: 10,
            x: 'bad',
            y: 12,
            extra: 99,
            blur2: 1,
          },
        },
        { time: 0.5, props: { opacity: 0.5, z: 1 } },
        { time: 'oops' },
        'bad',
        null,
      ],
    },
    { keyframes: [{ time: 0.3, props: { x: 10 } }] },
    { keyframes: [null, 'x'] },
  ]);

  assert.equal(sorted.keyframes.length, 3);
  assert.deepEqual(
    sorted.keyframes.map((frame) => frame.time),
    [0, 0.5, 1],
  );
  assert.deepEqual(sorted.keyframes[0].props, {});
  assert.deepEqual(sorted.keyframes[1].props, { opacity: 0.5 });
  assert.deepEqual(sorted.keyframes[2].props, {
    y: 12,
    scaleX: 0,
    scaleY: 1.5,
    rotation: 30,
    skewX: -10,
    skewY: 10,
    opacity: 1,
    blur: 0,
    brightness: 9,
    saturation: 0,
    hue: 45,
    progress: 1,
    countProgress: 0.4,
    wipe: 0,
  });

  assert.deepEqual(single.keyframes, [
    { time: 0.3, props: { x: 10 } },
    { time: 1, props: { x: 10 } },
  ]);
  assert.notEqual(single.keyframes[0].props, single.keyframes[1].props);

  assert.deepEqual(fallback.keyframes, [
    { time: 0, props: { opacity: 0 } },
    { time: 1, props: { opacity: 1 } },
  ]);
});

test('normalizeInteractions 校验事件、条件、启用状态并剔除空交互', () => {
  const nodeEvents: InteractionEvent[] = ['click', 'keyDown'];
  assert.deepEqual(normalizeInteractions('bad', nodeEvents), []);
  assert.deepEqual(normalizeInteractions({}, nodeEvents), []);

  const list = normalizeInteractions(
    [
      {
        id: 'i1',
        event: 'hoverEnter',
        key: 'Enter',
        actions: [{ type: 'restart' }],
        condition: { variable: '  score  ', operator: 'gte', value: '10' },
        enabled: false,
      },
      { id: 'i1', event: 'keyDown', actions: [{ type: 'restart' }], condition: { variable: '   ', operator: 'eq' }, extra: 1 },
      { event: 'click', actions: [] },
      { event: 'click', actions: [{ type: 'unknownAction' }, 'bad', null] },
      { event: 'click', actions: [{ type: 'restart' }], condition: 'bad', enabled: 1, key: 42 },
      { event: 'click', actions: [{ type: 'restart' }], condition: { variable: 'flag', operator: 'between', value: 0 } },
      'junk',
      null,
    ],
    nodeEvents,
  );

  assert.equal(list.length, 4);
  assert.equal(new Set(list.map((item) => item.id)).size, 4);
  assert.equal(list[0].id, 'i1');
  assert.equal(list[0].event, 'click');
  assert.equal(list[0].key, 'Enter');
  assert.equal(list[0].enabled, false);
  assert.deepEqual(list[0].condition, { variable: 'score', operator: 'gte', value: '10' });
  assert.match(list[0].actions[0].id, /^ac_/);
  assert.equal(list[0].actions[0].type, 'restart');

  assert.match(list[1].id, /^i_/);
  assert.notEqual(list[1].id, 'i1');
  assert.equal(list[1].event, 'keyDown');
  assert.equal(list[1].key, '');
  assert.equal(list[1].condition, null);
  assert.equal(list[1].enabled, true);
  assert.equal('extra' in list[1], false);

  assert.equal(list[2].event, 'click');
  assert.equal(list[2].key, '');
  assert.equal(list[2].condition, null);
  assert.equal(list[2].enabled, true);

  assert.deepEqual(list[3].condition, { variable: 'flag', operator: 'eq', value: '' });
  for (const item of list) {
    assert.equal(item.actions.length, 1);
    assert.match(item.actions[0].id, /^ac_/);
  }

  const nodeInteractions = normalizeNodes([
    {
      type: 'text',
      interactions: [
        { event: 'pageEnter', actions: [{ type: 'restart' }] },
        { event: 'pressDown', key: 'a', actions: [{ type: 'restart' }] },
        { event: 'keyDown', actions: [{ type: 'restart' }] },
      ],
    },
  ])[0].interactions;
  assert.deepEqual(
    nodeInteractions.map((item) => item.event),
    ['click', 'pressDown', 'click'],
  );
  assert.equal(nodeInteractions[1].key, 'a');

  const pageInteractions = normalizeProject({
    pages: [
      {
        interactions: [
          { event: 'click', actions: [{ type: 'restart' }] },
          { event: 'keyDown', key: 'Escape', actions: [{ type: 'restart' }] },
          { event: 'backgroundClick', actions: [{ type: 'restart' }] },
        ],
      },
    ],
  }).pages[0].interactions;
  assert.deepEqual(
    pageInteractions.map((item) => item.event),
    ['pageEnter', 'keyDown', 'backgroundClick'],
  );
  assert.equal(pageInteractions[0].key, '');
  assert.equal(pageInteractions[1].key, 'Escape');
});

test('各类型动作规范化、动作 ID 去重与 openUrl 消毒', () => {
  const interaction = normalizeInteractions(
    [
      {
        event: 'click',
        actions: [
          { type: 'gotoPage', mode: 'last', pageId: 'p2' },
          { type: 'gotoPage', mode: 'teleport' },
          { type: 'playAnimation', nodeId: 'n1', clipId: 123 },
          { type: 'stopAnimation', nodeId: 'n2', clipId: 'clip1' },
          { type: 'stopAnimation', nodeId: 'n3', reset: false },
          { type: 'show', nodeId: 'n4', effect: 'zoom' },
          { type: 'hide', nodeId: 'n5', effect: 'spin' },
          { type: 'toggle', nodeId: 'n6' },
          { type: 'setVariable', name: 'score', op: 'add', value: '5' },
          { type: 'setVariable', name: 'score', op: 'multiply' },
          { type: 'playAudio', assetId: 'a1', loop: true },
          { type: 'playAudio', assetId: 'a2' },
          { type: 'stopAudio' },
          { type: 'openUrl', url: ' https://example.com/x ', newWindow: false },
          { type: 'openUrl', url: 'javascript:alert(1)' },
          { type: 'fullscreen', exit: true },
          { type: 'fullscreen' },
          { type: 'restart' },
          { type: 'resetPage' },
          { type: 'unknown' },
          { id: 'keep', type: 'restart' },
          { id: 'keep', type: 'resetPage' },
        ],
      },
    ],
    ['click'],
  )[0];
  const actions = interaction.actions;
  assert.equal(actions.length, 21);
  const id = (index: number) => actions[index].id;
  assert.deepEqual(actions[0], { id: id(0), type: 'gotoPage', mode: 'last', pageId: 'p2' });
  assert.deepEqual(actions[1], { id: id(1), type: 'gotoPage', mode: 'next', pageId: '' });
  assert.deepEqual(actions[2], { id: id(2), type: 'playAnimation', nodeId: 'n1', clipId: '' });
  assert.deepEqual(actions[3], { id: id(3), type: 'stopAnimation', nodeId: 'n2', clipId: 'clip1', reset: true });
  assert.deepEqual(actions[4], { id: id(4), type: 'stopAnimation', nodeId: 'n3', clipId: '', reset: false });
  assert.deepEqual(actions[5], { id: id(5), type: 'show', nodeId: 'n4', effect: 'zoom' });
  assert.deepEqual(actions[6], { id: id(6), type: 'hide', nodeId: 'n5', effect: 'fade' });
  assert.deepEqual(actions[7], { id: id(7), type: 'toggle', nodeId: 'n6', effect: 'fade' });
  assert.deepEqual(actions[8], { id: id(8), type: 'setVariable', name: 'score', op: 'add', value: '5' });
  assert.deepEqual(actions[9], { id: id(9), type: 'setVariable', name: 'score', op: 'set', value: '' });
  assert.deepEqual(actions[10], { id: id(10), type: 'playAudio', assetId: 'a1', loop: true });
  assert.deepEqual(actions[11], { id: id(11), type: 'playAudio', assetId: 'a2', loop: false });
  assert.deepEqual(actions[12], { id: id(12), type: 'stopAudio' });
  assert.deepEqual(actions[13], { id: id(13), type: 'openUrl', url: 'https://example.com/x', newWindow: false });
  assert.deepEqual(actions[14], { id: id(14), type: 'openUrl', url: '', newWindow: true });
  assert.deepEqual(actions[15], { id: id(15), type: 'fullscreen', exit: true });
  assert.deepEqual(actions[16], { id: id(16), type: 'fullscreen', exit: false });
  assert.deepEqual(actions[17], { id: id(17), type: 'restart' });
  assert.deepEqual(actions[18], { id: id(18), type: 'resetPage' });
  assert.deepEqual(actions[19], { id: 'keep', type: 'restart' });
  assert.deepEqual(actions[20], { id: id(20), type: 'resetPage' });

  for (let index = 0; index < actions.length; index += 1) {
    if (index === 19) continue;
    assert.match(actions[index].id, /^ac_/);
  }
  assert.notEqual(id(20), 'keep');
  assert.equal(new Set(actions.map((action) => action.id)).size, actions.length);
});

test('sanitizeUrl 放行安全协议与相对路径并拦截脚本和数据协议', () => {
  const allowed = [
    'https://example.com/path?q=1#frag',
    'http://localhost:3000/a/b',
    'HTTPS://EXAMPLE.COM',
    'mailto:someone@example.com',
    'tel:+8613800000000',
    '/assets/logo.png',
    './relative/path',
    '../parent/page',
    '#section-2',
    '/',
    '//cdn.example.com/file.js',
  ];
  for (const url of allowed) {
    assert.equal(sanitizeUrl(url), url);
  }
  assert.equal(sanitizeUrl('  https://example.com/a  '), 'https://example.com/a');
  assert.equal(sanitizeUrl('\n/trimmed\n'), '/trimmed');

  const blocked = [
    '',
    '   ',
    'javascript:alert(1)',
    '  JavaScript:alert(1)',
    'data:text/html;base64,PHNjcmlwdD4=',
    'data:image/png;base64,AAA',
    'vbscript:msgbox(1)',
    'file:///etc/passwd',
    'ftp://example.com/file',
    'example.com/no-scheme',
    '?query=1',
    'javascript:void(0)',
  ];
  for (const url of blocked) {
    assert.equal(sanitizeUrl(url), '');
  }
});

test('parseProjectFile 解析导出 JSON、忽略未知字段并拒绝非法内容', () => {
  const exported = createProject('导出项目');
  const text = JSON.stringify(exported);
  const parsed = parseProjectFile(text);
  assert.deepEqual(parsed, normalizeProject(JSON.parse(text)));
  assert.equal(parsed.name, '导出项目');
  assert.equal(parsed.schema, SCHEMA_VERSION);
  assert.equal(parsed.pages.length, 1);
  assert.equal(parsed.pages[0].nodes.length, 3);

  const rawWithExtras = {
    ...exported,
    schema: 'legacy/v0',
    extraTop: 123,
    pages: [
      {
        ...exported.pages[0],
        extraPage: true,
        nodes: [...exported.pages[0].nodes, { type: 'bogus', id: 'x' }],
      },
    ],
  };
  const parsedExtras = parseProjectFile(JSON.stringify(rawWithExtras));
  assert.equal(parsedExtras.schema, SCHEMA_VERSION);
  assert.equal('extraTop' in parsedExtras, false);
  assert.equal('extraPage' in parsedExtras.pages[0], false);
  assert.equal(parsedExtras.pages[0].nodes.length, 3);

  const minimal = parseProjectFile('{"pages":[]}');
  assert.equal(minimal.pages.length, 1);
  assert.equal(minimal.pages[0].name, '封面');
  assert.equal(minimal.name, '未命名项目');

  assert.throws(() => parseProjectFile('{bad json'), /不是有效的 JSON 内容/);
  assert.throws(() => parseProjectFile(''), /不是有效的 JSON 内容/);
  assert.throws(() => parseProjectFile('[]'), /项目内容不是有效的对象/);
  assert.throws(() => parseProjectFile('null'), /项目内容不是有效的对象/);
  assert.throws(() => parseProjectFile('"text"'), /项目内容不是有效的对象/);
  assert.throws(() => parseProjectFile('123'), /项目内容不是有效的对象/);
  assert.throws(() => parseProjectFile('{}'), /项目文件缺少页面数据/);
  assert.throws(() => parseProjectFile('{"pages":"none"}'), /项目文件缺少页面数据/);
});

test('合法项目经 normalizeProject 规范化后再次规范化保持深度一致', () => {
  const raw = createProject('幂等测试', { width: 1280, height: 720, templateId: 'tpl-demo' });
  raw.pages[0].nodes.push(
    createNode('text', { id: 't1', x: 10, y: 20, style: { color: '#112233' } }),
    createNode('shape', { id: 's1', shape: 'star', fill: { type: 'linear', color: '#AABBCC' } }),
    createNode('button', { id: 'b1', label: '下一步' }),
    createNode('chart', { id: 'c1' }),
    createNode('table', { id: 'tb1' }),
    createNode('quizChoice', { id: 'q1' }),
    createNode('tabs', { id: 'tab1' }),
    createNode('timer', { id: 'tm1' }),
    createNode('effect', { id: 'ef1' }),
    createNode('flipCard', { id: 'fc1' }),
    createNode('hotspot', { id: 'hs1' }),
    createNode('progress', { id: 'pr1' }),
    createNode('icon', { id: 'ic1' }),
    createNode('image', { id: 'im1' }),
    createNode('group', {
      id: 'g1',
      children: [createNode('text', { id: 'gt1' }), createNode('shape', { id: 'gs1' })],
    }),
  );
  raw.pages[0].interactions = [
    {
      id: 'i1',
      event: 'click',
      actions: [{ id: 'a1', type: 'openUrl', url: 'https://example.com', newWindow: true }],
      condition: null,
      enabled: true,
    },
  ];

  const once = normalizeProject(raw);
  const twice = normalizeProject(once);
  assert.deepEqual(twice, once);
  assert.equal(twice.templateId, 'tpl-demo');
  assert.equal(twice.canvas.width, 1280);
  assert.equal(twice.pages[0].nodes.length, 18);
});

// ---------------- 游戏化配置规范化 ----------------

test('旧项目未显式带 game 时规范化结果不新增 game 字段', () => {
  const project = normalizeProject({ pages: [{ nodes: [] }] });
  assert.equal('game' in project.settings, false);
  assert.equal(project.settings.game, undefined);
  assert.equal('beat' in project.pages[0], false);
  assert.equal('guide' in project.pages[0], false);
  assert.equal('chapter' in project.pages[0], false);
  assert.equal('gameHooks' in project.pages[0], false);
});

test('四类判题节点创建与规范化都带默认 behavior，且不共享提示数组', () => {
  for (const type of ['quizChoice', 'fillBlank', 'sortable', 'matching'] as const) {
    const created = createNode(type);
    assert.deepEqual(created.behavior, DEFAULT_QUIZ_BEHAVIOR, `${type} 默认行为不一致`);
    const normalized = normalizeNodeOfType({ type, options: [] }, type);
    const behavior = (normalized as { behavior?: typeof DEFAULT_QUIZ_BEHAVIOR }).behavior;
    assert.deepEqual(behavior, DEFAULT_QUIZ_BEHAVIOR, `${type} 规范化默认行为不一致`);
    assert.notEqual(behavior, DEFAULT_QUIZ_BEHAVIOR);
    assert.notEqual(behavior!.hints, DEFAULT_QUIZ_BEHAVIOR.hints);
  }
  // 文本节点不受影响
  assert.equal('behavior' in createNode('text'), false);
});

test('normalizeQuizBehavior 裁剪提示数量与长度并钳制边界值', () => {
  const behavior = normalizeQuizBehavior({
    attempts: 9,
    hints: ['  提示一  ', '', '提示二', '提'.repeat(80), '提示四'],
    autoHintAfterWrong: false,
    hintPenalty: 0.9,
    revealAnswer: false,
    scoreWeight: 10,
    scored: false,
    timeLimitSec: 9999,
    required: false,
    allowRetry: false,
    correctText: '答对了',
    wrongText: '   ',
    explanation: '解析',
    extra: 'ignored',
  });
  assert.equal(behavior.attempts, 3);
  assert.equal(behavior.hints.length, 3);
  assert.equal(behavior.hints[0], '提示一');
  assert.equal(behavior.hints[1], '提示二');
  assert.equal(behavior.hints[2].length, 60);
  assert.equal(behavior.autoHintAfterWrong, false);
  assert.equal(behavior.hintPenalty, 0.5);
  assert.equal(behavior.revealAnswer, false);
  assert.equal(behavior.scoreWeight, 2);
  assert.equal(behavior.scored, false);
  assert.equal(behavior.timeLimitSec, 600);
  assert.equal(behavior.required, false);
  assert.equal(behavior.allowRetry, false);
  assert.equal(behavior.correctText, '答对了');
  assert.equal(behavior.wrongText, undefined);
  assert.equal(behavior.explanation, '解析');
  assert.equal('extra' in behavior, false);

  const defaults = normalizeQuizBehavior(undefined);
  assert.deepEqual(defaults, DEFAULT_QUIZ_BEHAVIOR);
  assert.equal('hintPenalty' in defaults, false);
});

test('normalizeGameSettings 缺省值与默认设置一致且幂等', () => {
  const defaults = normalizeGameSettings(undefined);
  const template = createDefaultGameSettings();
  assert.equal(defaults.enabled, template.enabled);
  assert.equal(defaults.version, 1);
  assert.deepEqual(defaults.scoring, template.scoring);
  assert.deepEqual(defaults.combo, template.combo);
  assert.deepEqual(defaults.xp, template.xp);
  assert.deepEqual(defaults.stars, template.stars);
  assert.deepEqual(defaults.hud, template.hud);
  assert.deepEqual(defaults.results, template.results);
  assert.equal(defaults.guide.enabled, template.guide.enabled);
  assert.equal(defaults.guide.typingSpeed, template.guide.typingSpeed);
  assert.equal(defaults.guide.defaultCharacter.name, template.guide.defaultCharacter.name);
  assert.equal(defaults.guide.defaultCharacter.avatar, template.guide.defaultCharacter.avatar);
  assert.equal(defaults.guide.bubble.radius, template.guide.bubble.radius);
  assert.deepEqual(defaults.guide.characters, []);
  assert.deepEqual(defaults.sound, template.sound);
  assert.deepEqual(defaults.feedback, template.feedback);
  assert.deepEqual(defaults.motion, template.motion);
  assert.deepEqual(defaults.classroom, template.classroom);
  assert.deepEqual(defaults.perf, template.perf);
  assert.deepEqual(defaults, normalizeGameSettings('bad'));
  assert.deepEqual(normalizeGameSettings(defaults), defaults);
  const explicit = normalizeGameSettings({ enabled: true });
  assert.equal(explicit.enabled, true);
  assert.equal(explicit.version, 1);
  assert.equal(explicit.hud.showScore, false);
  assert.equal(explicit.results.showScore, true);
  assert.equal(explicit.scoring.hintPenalty, 0);
  assert.equal(explicit.sound.music.enabled, false);
  assert.equal(explicit.motion.level, 'auto');
  assert.equal(explicit.classroom.leaderboard, 'off');
  assert.equal(explicit.theme.preset, 'classroom');
  assert.equal(explicit.guide.defaultCharacter.name, '小帧');
  assert.equal(explicit.guide.defaultCharacter.avatar, '🧭');
  assert.equal(explicit.guide.typingSpeed, 28);
  assert.equal(explicit.perf.tier2ResolutionScale, 0.7);
});

test('normalizeGameSettings 钳制各子项范围并过滤非法内容', () => {
  const settings = normalizeGameSettings({
    enabled: true,
    scoring: {
      basePoints: 99999,
      attemptScores: [-10, 200, 55],
      hintPenalty: 3,
      maxAttempts: 0,
      defaultWeight: 0.01,
      defaultRequired: false,
    },
    combo: {
      enabled: false,
      tiers: [
        { threshold: 6, multiplier: 9 },
        { threshold: 3, multiplier: 1.5 },
        { threshold: 3, multiplier: 2 },
        { threshold: 1, multiplier: 1 },
      ],
      xpMilestones: [{ threshold: 5, xp: 500 }, { threshold: 2, xp: -1 }],
      xpCapRatio: 9,
      resetOnWrong: false,
      carryAcrossPages: false,
    },
    xp: {
      thresholds: [10, 5, 5, 80, -3, 200],
      targetRatio: 5,
      attemptFactors: [0.2, 3, 0.5],
      perQuestionMin: 500,
      perQuestionMax: 1,
      completionBonus: 999,
      zeroAfterCompleted: false,
      roll: { baseSec: -1, perDecadeSec: 9, capSec: 99 },
    },
    stars: { enabled: false, twoStarAccuracy: 0.99, threeStarAccuracy: 0.1, threeStarNoHint: false, requireAllRequired: false },
    badges: {
      enabled: true,
      items: [
        { id: 'b1', name: '这是一个超过八个字的徽章名字', description: '描'.repeat(40), icon: 'not-exist', criterion: { kind: 'firstTryAccuracy', min: 3, minQuestions: 0 } },
        { id: 'b2', name: '错误条件', description: '', icon: 'award', criterion: { kind: 'unknown' } },
        { id: 'b3', name: '空章节', description: '', icon: 'award', criterion: { kind: 'hintFreeChapter', chapterId: '  ' } },
        { id: 'b4', name: '隐藏', description: '说明', icon: 'target', criterion: { kind: 'comboPeak', count: 5 }, hidden: true },
      ],
      toastMs: 99999,
      maxPerSession: 0,
    },
    hud: {
      position: 'bottom',
      scale: 9,
      hidePages: ['p1', '', 'p2'],
      showScore: true,
      goalCard: { enabled: true, title: '目标', points: ['一', '二', '三', '四'], minutes: 9999, rewardPreview: '奖励' },
    },
    learningPath: {
      nodes: Array.from({ length: 10 }, (_, i) => ({ id: `lp${i}`, label: '这是一个很长的标签', pageId: 'p1' })),
      groupBy: 'weird',
      showLabels: true,
    },
    results: {
      trigger: 'nope',
      delayMs: 99999,
      acts: [{ id: 'report', enabled: false, durationMs: 5 }],
      ctaText: '非常非常非常长的按钮文案超过十二个字',
      ctaAction: 'bad',
      scrimAlpha: 0.1,
      reopenShortcut: ' R ',
      pageId: 'p9',
    },
    guide: {
      enabled: true,
      defaultCharacter: { name: '名字超过八个字的角色', size: 999, position: 'up', accent: 'zzz' },
      characters: Array.from({ length: 8 }, (_, i) => ({ id: `c${i % 5}`, name: `角色${i}` })),
      bubble: { radius: 999, maxWidth: 1, fontSize: 99, background: 'red' },
      typingSpeed: 999,
      hideOnPages: ['p1'],
    },
    sound: {
      volume: 5,
      maxVoices: 99,
      throttleMs: 999,
      music: { enabled: true, volume: 1 },
      cues: { correct: { gain: 9, enabled: false, pitchSemitones: 99 }, unknownCue: { gain: 1 }, click: { gain: 'x' } },
    },
    feedback: { intensity: 'extreme', particles: { maxActive: 9999, scale: 99 }, floatText: { maxActive: 99 }, screenShake: { enabled: true, maxOffsetPx: 100, decayPerSec: 99 }, firstFeedbackBudgetMs: 1, throttleMs: 9999 },
    motion: { level: 'zoom' },
    classroom: { leaderboard: 'top10', teams: Array.from({ length: 9 }, (_, i) => ({ name: `小组${i}` })), timerByType: { conceptSec: 9999 } },
    theme: { preset: 'neon', accent: 'not-hex', radius: 999, hudStyle: 'glass', motionIntensity: 9 },
    perf: { windowFrames: 1, sampleEveryFrames: 999, tier1ResolutionScale: 9, tier3MaxFps: 0, filtersDisabledFromTier: 9, initialTierRules: { lowEndTier: 7 } },
  });

  assert.equal(settings.scoring.basePoints, 1000);
  assert.deepEqual(settings.scoring.attemptScores, [100, 55, 0]);
  assert.equal(settings.scoring.hintPenalty, 0.5);
  assert.equal(settings.scoring.maxAttempts, 1);
  assert.equal(settings.scoring.defaultWeight, 0.25);
  assert.equal(settings.scoring.defaultRequired, false);

  assert.equal(settings.combo.enabled, false);
  assert.deepEqual(settings.combo.tiers, [{ threshold: 2, multiplier: 1 }, { threshold: 3, multiplier: 1.5 }, { threshold: 6, multiplier: 5 }]);
  assert.deepEqual(settings.combo.xpMilestones, [{ threshold: 2, xp: 0 }, { threshold: 5, xp: 200 }]);
  assert.equal(settings.combo.xpCapRatio, 0.5);
  assert.equal(settings.combo.resetOnWrong, false);

  assert.deepEqual(settings.xp.thresholds, [0, 5, 10, 80, 200]);
  assert.equal(settings.xp.targetRatio, 1.25);
  assert.deepEqual(settings.xp.attemptFactors, [1, 0.5, 0.2]);
  assert.equal(settings.xp.perQuestionMin, 100);
  assert.equal(settings.xp.perQuestionMax, 100);
  assert.equal(settings.xp.completionBonus, 100);
  assert.equal(settings.xp.roll.baseSec, 0);
  assert.equal(settings.xp.roll.perDecadeSec, 1);
  assert.equal(settings.xp.roll.capSec, 5);

  assert.equal(settings.stars.twoStarAccuracy, 0.95);
  assert.equal(settings.stars.threeStarAccuracy, 0.95);
  assert.equal(settings.stars.requireAllRequired, false);

  assert.equal(settings.badges.items.length, 2);
  assert.equal(settings.badges.items[0].name.length, 8);
  assert.equal(settings.badges.items[0].description.length, 24);
  assert.equal(settings.badges.items[0].icon, 'sparkles');
  assert.deepEqual(settings.badges.items[0].criterion, { kind: 'firstTryAccuracy', min: 1, minQuestions: 1 });
  assert.equal(settings.badges.items[1].hidden, true);
  assert.equal(settings.badges.toastMs, 4000);
  assert.equal(settings.badges.maxPerSession, 1);

  assert.equal(settings.hud.position, 'top-left');
  assert.equal(settings.hud.scale, 1.5);
  assert.equal(settings.hud.showScore, true);
  assert.deepEqual(settings.hud.hidePages, ['p1', 'p2']);
  assert.deepEqual(settings.hud.goalCard.points, ['一', '二', '三']);
  assert.equal(settings.hud.goalCard.minutes, 600);

  assert.equal(settings.learningPath.nodes.length, 7);
  assert.equal(settings.learningPath.nodes[0].label.length, 6);
  assert.equal(settings.learningPath.groupBy, 'chapter');
  assert.equal(settings.learningPath.showLabels, true);

  assert.equal(settings.results.trigger, 'end');
  assert.equal(settings.results.delayMs, 3000);
  assert.deepEqual(settings.results.acts.map((act) => act.id), ['report', 'stars', 'xp', 'cta']);
  assert.equal(settings.results.acts[0].enabled, false);
  assert.equal(settings.results.acts[0].durationMs, 120);
  assert.equal(settings.results.acts[1].enabled, true);
  assert.equal(settings.results.ctaText.length, 12);
  assert.equal(settings.results.ctaAction, 'restart');
  assert.equal(settings.results.scrimAlpha, 0.5);
  assert.equal(settings.results.reopenShortcut, 'r');
  assert.equal(settings.results.pageId, 'p9');

  assert.equal(settings.guide.defaultCharacter.name.length, 8);
  assert.equal(settings.guide.defaultCharacter.size, 200);
  assert.equal(settings.guide.defaultCharacter.position, 'left');
  assert.equal(settings.guide.defaultCharacter.accent, DEFAULT_GUIDE_CHARACTER.accent.toLowerCase());
  assert.equal(settings.guide.characters.length, 4);
  assert.equal(new Set(settings.guide.characters.map((c) => c.id)).size, 4);
  assert.equal(settings.guide.bubble.radius, 32);
  assert.equal(settings.guide.bubble.maxWidth, 240);
  assert.equal(settings.guide.bubble.fontSize, 32);
  assert.equal(settings.guide.bubble.background, '#ffffff');
  assert.equal(settings.guide.typingSpeed, 60);
  assert.deepEqual(settings.guide.hideOnPages, ['p1']);

  assert.equal(settings.sound.volume, 1);
  assert.equal(settings.sound.maxVoices, 16);
  assert.equal(settings.sound.throttleMs, 120);
  assert.deepEqual(settings.sound.music, { enabled: true, volume: 0.5 });
  assert.deepEqual(settings.sound.cues, { correct: { enabled: false, gain: 2, pitchSemitones: 24 } });

  assert.equal(settings.feedback.intensity, 'auto');
  assert.equal(settings.feedback.particles.maxActive, 400);
  assert.equal(settings.feedback.particles.scale, 2);
  assert.equal(settings.feedback.floatText.maxActive, 16);
  assert.deepEqual(settings.feedback.screenShake, { enabled: true, maxOffsetPx: 18, decayPerSec: 5 });
  assert.equal(settings.feedback.firstFeedbackBudgetMs, 60);
  assert.equal(settings.feedback.throttleMs, 300);

  assert.equal(settings.motion.level, 'auto');
  assert.equal(settings.classroom.leaderboard, 'off');
  assert.equal(settings.classroom.teams.length, 6);
  assert.equal(settings.classroom.timerByType.conceptSec, 600);

  assert.equal(settings.theme.preset, 'classroom');
  assert.equal(settings.theme.accent, '#1d5c54');
  assert.equal(settings.theme.radius, 40);
  assert.equal(settings.theme.hudStyle, 'pill');
  assert.equal(settings.theme.motionIntensity, 1.25);

  assert.equal(settings.perf.windowFrames, 10);
  assert.equal(settings.perf.sampleEveryFrames, 120);
  assert.equal(settings.perf.tier1ResolutionScale, 1);
  assert.equal(settings.perf.tier3MaxFps, 1);
  assert.equal(settings.perf.filtersDisabledFromTier, 3);
  assert.equal(settings.perf.initialTierRules.lowEndTier, 2);

  // 规范化结果再次规范化保持深度一致（幂等）
  assert.deepEqual(normalizeGameSettings(settings), settings);
  assert.deepEqual(normalizeGameSettings(JSON.parse(JSON.stringify(settings))), settings);
});

test('normalizePageBeat / normalizeChapterCard / normalizeGuideConfig / normalizeGameHooks 规范化与幂等', () => {
  const beat = normalizePageBeat({ enabled: true, staggerMs: 5, firstScreenBudgetMs: 99999, exitAcceleration: 1, maxStaggerItems: 99, segmentMinMs: 1, segmentMaxMs: 99, heroNodeIds: ['n1', '', 3, 'n2'] });
  assert.deepEqual(beat, { enabled: true, staggerMs: 30, firstScreenBudgetMs: 2000, exitAcceleration: 0.75, maxStaggerItems: 12, segmentMinMs: 60, segmentMaxMs: 250, heroNodeIds: ['n1', 'n2'] });
  assert.deepEqual(normalizePageBeat(beat), beat);
  assert.equal(normalizePageBeat(undefined), undefined);
  const minimalBeat = normalizePageBeat({});
  assert.deepEqual(minimalBeat, { enabled: false, staggerMs: 50, firstScreenBudgetMs: 800, exitAcceleration: 0.65 });

  const chapter = normalizeChapterCard({ index: '0002', total: '05', title: '这是一段超过十二个字的章节标题', subtitle: '副标题'.repeat(10), holdMs: 99999 });
  assert.equal(chapter?.enabled, true);
  assert.equal(chapter?.index, '0002');
  assert.equal(chapter?.title.length, 12);
  assert.equal(chapter?.subtitle.length, 24);
  assert.equal(chapter?.holdMs, 2000);
  assert.deepEqual(normalizeChapterCard(chapter), chapter);

  const guide = normalizeGuideConfig({
    enabled: true,
    characterId: '',
    bubbleSide: 'left',
    yOffset: -999,
    steps: [
      { text: '', trigger: { kind: 'pageEnter' } },
      { id: 's1', text: '点击卡片看看', trigger: { kind: 'click', nodeId: 'n1', key: 'Enter' }, autoAdvanceMs: 99999, emotion: 'happy', once: true },
      { id: 's2', text: '答对啦', trigger: { kind: 'afterAnswer', correct: false } },
      { id: 's3', text: '等待', trigger: { kind: 'afterMs', ms: 99999 } },
      { id: 's4', text: '手动', trigger: { kind: 'manual' }, anchorNodeId: 'n2' },
      { id: 's5', text: '未知触发', trigger: { kind: 'weird' } },
    ],
  });
  assert.ok(guide);
  assert.equal(guide!.characterId, 'default');
  assert.equal(guide!.yOffset, -400);
  assert.equal(guide!.steps.length, 5);
  assert.deepEqual(guide!.steps[0].trigger, { kind: 'click', nodeId: 'n1', key: 'Enter' });
  assert.equal(guide!.steps[0].autoAdvanceMs, 8000);
  assert.equal(guide!.steps[0].emotion, 'happy');
  assert.equal(guide!.steps[0].once, true);
  assert.deepEqual(guide!.steps[1].trigger, { kind: 'afterAnswer', correct: false });
  assert.deepEqual(guide!.steps[2].trigger, { kind: 'afterMs', ms: 60000 });
  assert.deepEqual(guide!.steps[3].trigger, { kind: 'manual' });
  assert.equal(guide!.steps[3].anchorNodeId, 'n2');
  assert.deepEqual(guide!.steps[4].trigger, { kind: 'pageEnter' });
  assert.deepEqual(normalizeGuideConfig(guide), guide);

  const hooks = normalizeGameHooks([
    { id: 'h1', event: 'correct', actions: [{ id: 'a1', type: 'gotoPage', mode: 'next' }], condition: { variable: 'game.combo', operator: 'gte', value: '3' } },
    { id: 'h2', event: 'unknown', actions: [{ id: 'a2', type: 'restart' }] },
    { id: 'h3', event: 'wrong', actions: [] },
    'bad',
  ]);
  assert.equal(hooks.length, 2);
  assert.equal(hooks[0].event, 'correct');
  assert.deepEqual(hooks[0].condition, { variable: 'game.combo', operator: 'gte', value: '3' });
  assert.equal(hooks[0].enabled, true);
  assert.equal(hooks[1].event, 'correct');
  assert.deepEqual(normalizeGameHooks(hooks), hooks);
});

test('normalizeProject 保留并规范化页面级扩展字段与 game 设置，再次规范化幂等', () => {
  const raw = {
    pages: [
      {
        id: 'p1',
        nodes: [{ id: 'q1', type: 'quizChoice', behavior: { attempts: 2, hints: ['提示'] } }],
        transition: { type: 'chapter', duration: 480, easing: 'easeOutCubic', exitRatio: 0.9 },
        beat: { enabled: true, staggerMs: 60 },
        guide: { enabled: true, steps: [{ text: '第一步' }] },
        chapter: { index: '01', total: '03', title: '第一章', holdMs: 400 },
        gameHooks: [{ id: 'h1', event: 'levelUp', actions: [{ type: 'restart' }] }],
      },
      { id: 'p2', nodes: [], transition: { type: 'fade', duration: 400, easing: 'linear' } },
    ],
    settings: { defaultTransition: { type: 'fade', duration: 420, easing: 'easeInOutCubic' }, game: { enabled: true, scoring: { basePoints: 200 } } },
  };
  const once = normalizeProject(raw);
  assert.equal(once.settings.game?.enabled, true);
  assert.equal(once.settings.game?.scoring.basePoints, 200);
  assert.equal(once.settings.game?.hud.showScore, false);
  assert.equal(once.pages[0].transition.type, 'chapter');
  assert.equal(once.pages[0].transition.exitRatio, 0.4);
  assert.equal('exitRatio' in once.pages[1].transition, false);
  assert.equal(once.pages[0].beat?.enabled, true);
  assert.equal(once.pages[0].guide?.steps.length, 1);
  assert.equal(once.pages[0].chapter?.title, '第一章');
  assert.equal(once.pages[0].gameHooks?.length, 1);
  const quiz = once.pages[0].nodes[0];
  assert.equal(quiz.type, 'quizChoice');
  if (quiz.type === 'quizChoice') {
    assert.equal(quiz.behavior?.attempts, 2);
    assert.deepEqual(quiz.behavior?.hints, ['提示']);
    assert.equal(quiz.behavior?.revealAnswer, true);
  }
  // 规范化后再经过一次规范化保持深度一致（幂等）
  const stable = normalizeProject(once);
  assert.deepEqual(normalizeProject(stable), stable);
  assert.deepEqual(stable.settings.game, once.settings.game);
  assert.deepEqual(stable.pages[0].nodes, once.pages[0].nodes);
  assert.deepEqual(stable.pages[0].guide, once.pages[0].guide);
});

test('复制节点与页面时 behavior.hints 与页面扩展字段相互隔离', () => {
  const node = createNode('quizChoice', { id: 'q1', behavior: { attempts: 2, hints: ['提示甲'], autoHintAfterWrong: true, revealAnswer: true, scoreWeight: 1, scored: true, timeLimitSec: 0, required: true, allowRetry: true } });
  const idMap = new Map<string, string>();
  const copy = cloneNodeDeep(node, idMap);
  assert.equal(copy.type, 'quizChoice');
  if (copy.type === 'quizChoice' && node.type === 'quizChoice') {
    copy.behavior!.hints.push('提示乙');
    assert.deepEqual(node.behavior!.hints, ['提示甲']);
    assert.notEqual(copy.behavior, node.behavior);
  }

  const page = normalizeProject({
    pages: [
      {
        id: 'p1',
        nodes: [{ id: 'n1', type: 'text', text: '原文' }],
        beat: { enabled: true, heroNodeIds: ['n1'] },
        guide: { steps: [{ id: 's1', text: '引导', trigger: { kind: 'click', nodeId: 'n1' } }] },
        chapter: { index: '01', title: '第一章' },
        gameHooks: [{ id: 'h1', event: 'correct', condition: { variable: 'game.combo', operator: 'gte', value: '2' }, actions: [{ id: 'a1', type: 'show', nodeId: 'n1', effect: 'fade' }] }],
      },
    ],
  }).pages[0];
  const cloned = clonePage(page, '副本');
  assert.notEqual(cloned.beat, page.beat);
  assert.notEqual(cloned.beat!.heroNodeIds, page.beat!.heroNodeIds);
  assert.notEqual(cloned.guide, page.guide);
  assert.notEqual(cloned.guide!.steps[0], page.guide!.steps[0]);
  assert.notEqual(cloned.chapter, page.chapter);
  assert.notEqual(cloned.gameHooks, page.gameHooks);
  assert.notEqual(cloned.gameHooks![0].condition, page.gameHooks![0].condition);
  assert.notEqual(cloned.gameHooks![0].actions, page.gameHooks![0].actions);
  assert.notEqual(cloned.gameHooks![0].actions[0].id, page.gameHooks![0].actions[0].id);
  // 钩子中引用的节点 ID 已重映射到复制后的节点
  const clonedNodeId = cloned.nodes[0].id;
  const showAction = cloned.gameHooks![0].actions[0];
  assert.equal(showAction.type, 'show');
  if (showAction.type === 'show') {
    assert.equal(showAction.nodeId, clonedNodeId);
    assert.notEqual(showAction.nodeId, 'n1');
  }
});

/** 通过 normalizeProject 规范化单个节点并按类型取回（用于四类判题节点的默认行为断言） */
function normalizeNodeOfType(raw: Record<string, unknown>, type: SceneNode['type']): Extract<SceneNode, { type: typeof type }> {
  const project = normalizeProject({ pages: [{ nodes: [raw] }] });
  const found = project.pages[0].nodes.find((node) => node.type === type);
  assert.ok(found, `未找到类型为 ${type} 的规范化节点`);
  return found as Extract<SceneNode, { type: typeof type }>;
}

test('validateGameSettings 合规游戏化项目无告警', () => {
  const project = createProject('校验项目');
  const page = project.pages[0];
  page.nodes.push(createNode('quizChoice', { id: 'q-clean' }));
  const game = createDefaultGameSettings();
  game.enabled = true;
  game.badges.items = Array.from({ length: 5 }, (_, index) => ({
    id: `badge-${index}`,
    name: `徽章${index}`,
    description: '完成一项挑战',
    icon: 'trophy',
    criterion: { kind: 'completeAll' as const },
  }));
  game.learningPath.nodes = Array.from({ length: 5 }, (_, index) => ({
    id: `path-${index}`,
    label: `节点${index}`,
    pageId: page.id,
    required: true,
  }));
  game.hud.goalCard = { enabled: true, title: '本课目标', points: ['读', '练', '测'], minutes: 20, rewardPreview: '证书' };
  project.settings.game = game;
  assert.deepEqual(validateGameSettings(project), []);
  // 无 game 且普通页面同样无告警
  assert.deepEqual(validateGameSettings(createProject('旧项目')), []);
});

test('validateGameSettings 对游戏化设置越界项给出中文告警与定位字段', () => {
  const project = createProject('告警项目');
  const page = project.pages[0];
  page.transition = { type: 'fade', duration: 900, easing: 'easeOutCubic' };
  page.beat = { enabled: true, staggerMs: 50, firstScreenBudgetMs: 1200, exitAcceleration: 0.65 };
  // 4 个无限循环片段
  for (let index = 0; index < 4; index += 1) {
    const node = createNode('shape', { id: `loop-${index}` });
    node.animations = [{ id: `clip-${index}`, name: '循环', trigger: 'manual', startMode: 'delay', delay: 0, duration: 800, easing: 'linear', repeat: -1, yoyo: true, enabled: true, keyframes: [] }];
    page.nodes.push(node);
  }
  // 一个提示越界的计分题
  const quiz = createNode('quizChoice', { id: 'q-bad' });
  quiz.behavior = { ...DEFAULT_QUIZ_BEHAVIOR, hints: ['一', '二', '三', '四', '提'.repeat(65)], attempts: 5, scoreWeight: 3, timeLimitSec: 700 };
  page.nodes.push(quiz);
  const game = createDefaultGameSettings();
  game.enabled = true;
  game.badges.items = [
    { id: 'dup', name: '超长名称的徽章呀吧', description: '说'.repeat(30), icon: 'not-an-icon', criterion: { kind: 'completeAll' } },
    { id: 'dup', name: '重复', description: '短', icon: 'trophy', criterion: { kind: 'completeAll' } },
  ];
  game.learningPath.nodes = [
    { id: 'p1', label: '超长的路径标签', pageId: 'missing-page', required: true },
    { id: 'p1', label: '正常', pageId: page.id, required: true },
  ];
  game.feedback.particles.maxActive = 300;
  game.feedback.floatText.maxActive = 20;
  game.hud.goalCard = { enabled: true, title: '目标', points: ['1', '2', '3', '4'], minutes: 10, rewardPreview: '' };
  project.settings.game = game;

  const issues = validateGameSettings(project);
  const fields = new Set(issues.map((issue) => issue.field));
  const messages = issues.map((issue) => issue.message).join('\n');
  assert.ok(fields.has(`pages.${page.id}.transition.duration`));
  assert.ok(fields.has(`pages.${page.id}.beat.firstScreenBudgetMs`));
  assert.ok(fields.has(`pages.${page.id}.nodes`));
  assert.ok(fields.has(`pages.${page.id}.nodes.q-bad.behavior.hints`));
  assert.ok(fields.has(`pages.${page.id}.nodes.q-bad.behavior.attempts`));
  assert.ok(fields.has(`pages.${page.id}.nodes.q-bad.behavior.scoreWeight`));
  assert.ok(fields.has(`pages.${page.id}.nodes.q-bad.behavior.timeLimitSec`));
  assert.ok(fields.has('game.badges.items'));
  assert.ok(fields.has('game.badges.items.0.name'));
  assert.ok(fields.has('game.badges.items.0.description'));
  assert.ok(fields.has('game.badges.items.0.icon'));
  assert.ok(fields.has('game.badges.items.1.id'));
  assert.ok(fields.has('game.learningPath.nodes'));
  assert.ok(fields.has('game.learningPath.nodes.0.label'));
  assert.ok(fields.has('game.learningPath.nodes.0.pageId'));
  assert.ok(fields.has('game.learningPath.nodes.1.id'));
  assert.ok(fields.has('game.feedback.particles.maxActive'));
  assert.ok(fields.has('game.feedback.floatText.maxActive'));
  assert.ok(fields.has('game.hud.goalCard.points'));
  assert.ok(messages.includes('900ms') && messages.includes('无限循环'));
  assert.ok(issues.some((issue) => issue.field === 'game.badges.items.1.id' && issue.level === 'error'));
  assert.ok(issues.some((issue) => issue.field === 'game.learningPath.nodes.0.pageId' && issue.level === 'error'));
  for (const issue of issues) assert.ok(/[\u4e00-\u9fa5]/.test(issue.message), '问题描述需为中文');
});

test('validateGameSettings 在启用游戏化但无可计分题时告警，练习题不计入', () => {
  const project = createProject('无计分题');
  const quiz = createNode('quizChoice', { id: 'practice' });
  quiz.behavior = { ...DEFAULT_QUIZ_BEHAVIOR, scored: false, required: false };
  project.pages[0].nodes.push(quiz);
  const game = createDefaultGameSettings();
  game.enabled = true;
  project.settings.game = game;
  const issues = validateGameSettings(project);
  assert.ok(issues.some((issue) => issue.field === 'game.enabled' && issue.level === 'warn'));
  // 加上一道计分题后不再告警
  project.pages[0].nodes.push(createNode('fillBlank', { id: 'scored' }));
  assert.ok(!validateGameSettings(project).some((issue) => issue.field === 'game.enabled'));
});


test('交互增强字段规范化：找一找热区、词卡填空、拖拽分类与滑块目标区间', () => {
  const nodes = normalizeNodes([
    {
      type: 'hotspot', id: 'hs-find', mode: 'find', isTarget: false, variableName: ' found_a ', foundTip: '找到了',
      wrongTip: '不对', allFoundVariable: ' all_found ', tip: '普通提示',
    },
    { type: 'hotspot', id: 'hs-bad', mode: 'unknown' },
    {
      type: 'fillBlank', id: 'fb-bank', wordBank: ['甲', '乙', ' 甲 ', '', 3, 'x'.repeat(40)], wordBankReuse: true,
      blanks: [{ id: 'b1', label: '空', answers: ['甲'], width: 120 }],
    },
    {
      type: 'sortable', id: 'sort-cls', mode: 'classify', instantCheck: false,
      items: [
        { id: 'i1', text: '一' }, { id: 'i2', text: '二' }, { id: 'i3', text: '三' }, { id: 'i4', text: '四' }, { id: 'i5', text: '五' },
      ],
      correctOrder: ['i1', 'i2', 'i3', 'i4', 'i5'],
      categories: [
        { id: 'c1', label: '第一类', accepts: ['i1', 'i1', 'missing'], color: '#ff0000' },
        { id: 'c2', label: '', accepts: ['i2', 'i1'] },
        { id: 'c3', label: '第三类', accepts: ['i3', 'i2'] },
        { id: 'c4', label: '第四类', accepts: ['i4'], color: 'not-a-color' },
        { id: 'c5', label: '第五类', accepts: ['i5'] },
      ],
    },
    {
      type: 'sortable', id: 'sort-one-cat', mode: 'classify',
      items: [{ id: 'a1', text: '甲' }],
      categories: [{ id: 'only', label: '唯一一类', accepts: ['a1'] }],
    },
    {
      type: 'sortable', id: 'sort-order', mode: 'order',
      items: [{ id: 'o1', text: '一' }, { id: 'o2', text: '二' }],
      categories: [{ id: 'x', label: '不应保留', accepts: ['o1'] }, { id: 'y', label: '不应保留', accepts: ['o2'] }],
    },
    { type: 'slider', id: 'sl-clamp', min: 0, max: 100, step: 5, targetMin: 120, targetMax: -10, targetLabel: '越界区间' },
    { type: 'slider', id: 'sl-swap', min: 0, max: 100, targetMin: 70, targetMax: 30 },
    { type: 'slider', id: 'sl-same', min: 0, max: 100, targetMin: 50, targetMax: 50 },
    { type: 'slider', id: 'sl-missing', min: 0, max: 100, targetMin: 20 },
  ]);
  const find = nodeOfType(nodes.filter((node) => node.id === 'hs-find'), 'hotspot');
  assert.equal(find.mode, 'find');
  assert.equal(find.isTarget, false);
  assert.equal(find.variableName, 'found_a');
  assert.equal(find.foundTip, '找到了');
  assert.equal(find.wrongTip, '不对');
  assert.equal(find.allFoundVariable, 'all_found');
  assert.equal(nodeOfType(nodes.filter((node) => node.id === 'hs-bad'), 'hotspot').mode, 'info');

  const bank = nodeOfType(nodes.filter((node) => node.id === 'fb-bank'), 'fillBlank');
  assert.deepEqual(bank.wordBank, ['甲', '乙', '甲', 'x'.repeat(30)]);
  assert.equal(bank.wordBankReuse, true);

  const cls = nodeOfType(nodes.filter((node) => node.id === 'sort-cls'), 'sortable');
  assert.equal(cls.mode, 'classify');
  assert.equal(cls.instantCheck, false);
  assert.equal(cls.categories?.length, 4);
  assert.equal(cls.categories?.[0].label, '第一类');
  assert.equal(cls.categories?.[0].color, '#ff0000');
  assert.deepEqual(cls.categories?.[0].accepts, ['i1', 'i5']);
  assert.equal(cls.categories?.[1].label, '分类 2');
  assert.deepEqual(cls.categories?.[1].accepts, ['i2']);
  assert.deepEqual(cls.categories?.[2].accepts, ['i3']);
  assert.deepEqual(cls.categories?.[3].accepts, ['i4']);
  assert.equal('color' in (cls.categories?.[3] ?? {}), false);

  const oneCat = nodeOfType(nodes.filter((node) => node.id === 'sort-one-cat'), 'sortable');
  assert.equal(oneCat.mode, 'order');
  assert.deepEqual(oneCat.categories, []);
  const order = nodeOfType(nodes.filter((node) => node.id === 'sort-order'), 'sortable');
  assert.equal(order.mode, 'order');
  assert.deepEqual(order.categories, []);

  const clampSlider = nodeOfType(nodes.filter((node) => node.id === 'sl-clamp'), 'slider');
  assert.equal(clampSlider.targetMin, 0);
  assert.equal(clampSlider.targetMax, 100);
  assert.equal(clampSlider.targetLabel, '越界区间');
  const swapSlider = nodeOfType(nodes.filter((node) => node.id === 'sl-swap'), 'slider');
  assert.equal(swapSlider.targetMin, 30);
  assert.equal(swapSlider.targetMax, 70);
  assert.equal(swapSlider.targetLabel, '目标区间');
  assert.equal(nodeOfType(nodes.filter((node) => node.id === 'sl-same'), 'slider').targetMin, undefined);
  assert.equal(nodeOfType(nodes.filter((node) => node.id === 'sl-missing'), 'slider').targetMax, undefined);

  // 再次规范化应保持结果幂等
  const again = normalizeNodes(JSON.parse(JSON.stringify(nodes)));
  assert.deepEqual(again, nodes);
});
