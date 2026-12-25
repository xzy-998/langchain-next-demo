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
  normalizeInteractions,
  normalizeNodes,
  normalizeProject,
  parseProjectFile,
  sanitizeUrl,
} from '../src/shared/validation';
import { createNode, createProject } from '../src/shared/defaults';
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
