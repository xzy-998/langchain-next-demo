/**
 * 延展玩法写实材质皮肤单元测试：
 * 覆盖 playSkin（纸签 / 珐琅底图 SVG 结构、几何规范化、明暗配色派生、穿线孔位置、缓存键与端子配色）
 * 与 skinSlot（纹理未就绪登记回调、就绪通知、回调更新、失败重试上限、销毁退订与超大尺寸跳过）。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mixHex } from '@/shared/palette';
import {
  buildPlayCardSkinSvg,
  cordEndpointColors,
  playCardSkinKey,
  type PlayCardSkinInput,
} from '@/runtime/playSkin';
import { createSkinSlot } from '@/runtime/skinSlot';
import type { SceneBuildContext } from '@/runtime/types';

const BASE_INPUT: PlayCardSkinInput = {
  material: 'paper',
  width: 240,
  height: 64,
  radius: 14,
  base: '#FFFFFF',
  border: '#CBD7D3',
  accent: '#1D5C54',
  seed: 41,
};

test('playSkin：纸签底图 SVG 自包含且不包含文本与外链', () => {
  const svg = buildPlayCardSkinSvg(BASE_INPUT);
  assert.ok(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="64" viewBox="0 0 240 64">'));
  assert.ok(svg.endsWith('</svg>'));
  // 除 SVG 命名空间外不含其它 URL
  assert.equal(svg.match(/https?:\/\//g)?.length, 1);
  assert.ok(!svg.includes('<text'));
  assert.ok(!svg.includes('<image'));
  // 渐变、纸纹滤镜与圆角裁切均在
  assert.ok(svg.includes('id="pg"'));
  assert.ok(svg.includes('id="pgloss"'));
  assert.ok(svg.includes('id="pshade"'));
  assert.ok(svg.includes('id="pgrain"'));
  assert.ok(svg.includes('id="pclip"'));
  assert.ok(svg.includes('feTurbulence'));
  assert.ok(svg.includes('feColorMatrix'));
  // 纸签材质比珐琅描边更细
  assert.ok(svg.includes('stroke-width="1"'));
  const enamel = buildPlayCardSkinSvg({ ...BASE_INPUT, material: 'enamel' });
  assert.ok(enamel.includes('stroke-width="1.3"'));
  assert.notEqual(enamel, svg);
});

test('playSkin：几何规范化（小数取整、圆角钳制、极小与非法尺寸兜底、直角圆角）', () => {
  const rounded = buildPlayCardSkinSvg({ ...BASE_INPUT, width: 240.6, height: 63.4, radius: 13.6 });
  assert.ok(rounded.includes('width="241" height="63" viewBox="0 0 241 63"'));
  assert.ok(rounded.includes('rx="13"') && rounded.includes('rx="11.8"'));
  // 圆角大于短边一半时被钳到 floor(短边/2)
  const clamped = buildPlayCardSkinSvg({ ...BASE_INPUT, width: 40, height: 20, radius: 99 });
  assert.ok(clamped.includes('width="40" height="20"'));
  assert.ok(clamped.includes('rx="9"') && clamped.includes('rx="7.8"'));
  // 半径 0 时不绘制内沿高光
  const square = buildPlayCardSkinSvg({ ...BASE_INPUT, radius: 0 });
  assert.ok(!square.includes('stroke-opacity="0.72"') && !square.includes('stroke-opacity="0.14"'));
  // 0、负数与非有限尺寸兜底为 4px，不抛错
  for (const bad of [0, -12, Number.NaN, Number.POSITIVE_INFINITY]) {
    const svg = buildPlayCardSkinSvg({ ...BASE_INPUT, width: bad, height: bad, radius: Number.NaN });
    assert.ok(svg.includes('width="4" height="4" viewBox="0 0 4 4"'));
  }
});

test('playSkin：浅底与深底分别派生明暗色，底色保持原色', () => {
  const light = buildPlayCardSkinSvg({ ...BASE_INPUT, base: '#FFFFFF' });
  const expectedLightHi = mixHex('#FFFFFF', '#FFF8EC', 0.55);
  assert.ok(light.includes(`stop-color="${expectedLightHi}"`));
  assert.ok(light.includes('0 0 0 0 0.3  0 0 0 0 0.24  0 0 0 0 0.17'), '浅底使用偏暖的深色噪点');
  // 浅底纸签光泽更低，深底珐琅光泽更亮
  assert.ok(light.includes('stop-opacity="0.2"'));

  const darkBase = '#221B4A';
  const dark = buildPlayCardSkinSvg({ ...BASE_INPUT, material: 'enamel', base: darkBase, border: '#3D3272', accent: '#FFB020' });
  const expectedDarkHi = mixHex(darkBase, '#FFFFFF', 0.14);
  assert.ok(dark.includes(`stop-color="${expectedDarkHi}"`));
  assert.ok(dark.includes('0 0 0 0 0.94  0 0 0 0 0.9  0 0 0 0 0.82'), '深底使用偏暖的浅色噪点');
  assert.notEqual(dark, light);
});

test('playSkin：穿线孔按左右位置与卡高收敛，未设置时不绘制', () => {
  const left = buildPlayCardSkinSvg({ ...BASE_INPUT, width: 200, height: 48, eyelet: 'left' });
  const right = buildPlayCardSkinSvg({ ...BASE_INPUT, width: 200, height: 48, eyelet: 'right' });
  // er = clamp(round(min(48*0.17, 6)), 3, 6) = 6
  assert.ok(left.includes('<circle cx="6.6" cy="24.0" r="6"'));
  assert.ok(right.includes('<circle cx="193.4" cy="24.0" r="6"'));
  assert.ok(left.includes('A 6.0 6.0'), '穿线孔高光弧半径与孔半径一致');
  // 小尺寸卡片孔半径收敛到 3
  const small = buildPlayCardSkinSvg({ ...BASE_INPUT, width: 80, height: 20, eyelet: 'left' });
  assert.ok(small.includes('<circle cx="3.6" cy="10.0" r="3"'));
  // 高卡片孔半径封顶 6
  const tall = buildPlayCardSkinSvg({ ...BASE_INPUT, width: 160, height: 120, eyelet: 'right' });
  assert.ok(tall.includes('r="6"'));
  const none = buildPlayCardSkinSvg(BASE_INPUT);
  assert.ok(!none.includes('<circle'));
});

test('playSkin：缓存键对同一输入稳定，对材质、尺寸、圆角、配色、孔位与种子敏感', () => {
  const key = playCardSkinKey(BASE_INPUT);
  assert.equal(playCardSkinKey({ ...BASE_INPUT }), key);
  // 小数尺寸取整后与整数一致
  assert.equal(playCardSkinKey({ ...BASE_INPUT, width: 240.2, height: 63.7 }), key);
  assert.notEqual(playCardSkinKey({ ...BASE_INPUT, material: 'enamel' }), key);
  assert.notEqual(playCardSkinKey({ ...BASE_INPUT, width: 241 }), key);
  assert.notEqual(playCardSkinKey({ ...BASE_INPUT, radius: 12 }), key);
  assert.notEqual(playCardSkinKey({ ...BASE_INPUT, base: '#FBFCF7' }), key);
  assert.notEqual(playCardSkinKey({ ...BASE_INPUT, border: '#D5E2D4' }), key);
  assert.notEqual(playCardSkinKey({ ...BASE_INPUT, accent: '#2F9E7A' }), key);
  assert.notEqual(playCardSkinKey({ ...BASE_INPUT, eyelet: 'left' }), key);
  assert.notEqual(playCardSkinKey({ ...BASE_INPUT, eyelet: 'right' }), key);
  assert.notEqual(playCardSkinKey({ ...BASE_INPUT, seed: 42 }), key);
  assert.ok(key.startsWith('play:paper:240x64:r14:#ffffff:#cbd7d3:#1d5c54:-:42'));
  assert.ok(playCardSkinKey({ ...BASE_INPUT, seed: Number.NaN }).endsWith(':-:0'));
  // 非法颜色回退到默认色，不抛错
  assert.doesNotThrow(() => playCardSkinKey({ ...BASE_INPUT, base: 'not-a-color', accent: '' }));
});

test('playSkin：连线端子配色由线条颜色派生且可区分底色与高光', () => {
  const colors = cordEndpointColors('#2F9E7A');
  assert.ok(colors.fill && colors.rim && colors.gloss);
  assert.equal(colors.fill, mixHex('#2F9E7A', '#FFFFFF', 0.16));
  assert.equal(colors.rim, mixHex('#2F9E7A', '#2A2117', 0.42));
  assert.equal(colors.gloss, '#FFFFFF');
  const dark = cordEndpointColors('#14532D');
  assert.equal(dark.gloss, '#F5EFE2');
  // 非法输入回退为默认强调色
  assert.deepEqual(cordEndpointColors('oops'), cordEndpointColors('#1D5C54'));
});

/** 构造最小纹理仓库替身，记录调用与订阅情况 */
function createFakeContext(): {
  ctx: SceneBuildContext;
  cache: Map<string, unknown>;
  listeners: Set<() => void>;
  calls: { key: string; width: number; height: number }[];
  notify: () => void;
  renders: () => number;
} {
  const cache = new Map<string, unknown>();
  const listeners = new Set<() => void>();
  const calls: { key: string; width: number; height: number }[] = [];
  let renderCount = 0;
  const textures = {
    getSvgTexture(key: string, _svg: string, width: number, height: number) {
      calls.push({ key, width, height });
      return cache.get(key) ?? null;
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
  const ctx = {
    textures,
    requestRender: () => {
      renderCount += 1;
    },
  } as unknown as SceneBuildContext;
  return {
    ctx,
    cache,
    listeners,
    calls,
    notify: () => {
      for (const listener of Array.from(listeners)) listener();
    },
    renders: () => renderCount,
  };
}

const SPEC = {
  key: 'play:test',
  svg: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"></svg>',
  width: 40,
  height: 20,
};

test('skinSlot：纹理未就绪时登记回调，就绪通知后回调一次并请求重绘', () => {
  const fake = createFakeContext();
  const slot = createSkinSlot(fake.ctx);
  let ready = 0;
  assert.equal(slot.get(SPEC, () => {
    ready += 1;
  }), null);
  assert.equal(fake.listeners.size, 1);
  assert.equal(ready, 0);
  // 重建时更新回调，仍只触发最新回调
  let updated = 0;
  assert.equal(slot.get(SPEC, () => {
    updated += 1;
  }), null);
  assert.equal(fake.calls.length, 2);
  const texture = { label: 'tex' };
  fake.cache.set(SPEC.key, texture);
  fake.notify();
  assert.equal(ready, 0);
  assert.equal(updated, 1);
  assert.equal(fake.renders(), 1);
  assert.equal(fake.listeners.size, 0, '全部就绪后退订');
  // 再次获取同步返回纹理，不再登记或订阅
  assert.equal(slot.get(SPEC, () => {
    ready += 1;
  }), texture);
  assert.equal(fake.listeners.size, 0);
});

test('skinSlot：纹理持续未就绪时限制重试次数后放弃，避免无限重试', () => {
  const fake = createFakeContext();
  const slot = createSkinSlot(fake.ctx);
  let ready = 0;
  assert.equal(slot.get(SPEC, () => {
    ready += 1;
  }), null);
  // 第 1 次 get 触发首次加载，随后 4 次通知重试（flushTries 由 0 递增到 4 后放弃）
  for (let i = 0; i < 4; i += 1) fake.notify();
  assert.equal(ready, 0);
  assert.equal(fake.listeners.size, 0);
  assert.equal(fake.renders(), 0);
});

test('skinSlot：销毁后退订，后续获取返回空；超大尺寸不生成纹理', () => {
  const fake = createFakeContext();
  const slot = createSkinSlot(fake.ctx);
  slot.get(SPEC, () => {});
  assert.equal(fake.listeners.size, 1);
  slot.dispose();
  assert.equal(fake.listeners.size, 0);
  assert.equal(slot.get(SPEC, () => {}), null);

  const huge = createFakeContext();
  const bigSlot = createSkinSlot(huge.ctx);
  assert.equal(bigSlot.get({ ...SPEC, width: 4000, height: 4000 }, () => {}), null);
  assert.equal(bigSlot.get({ ...SPEC, width: 0, height: 0 }, () => {}), null);
  assert.equal(huge.calls.length, 0);
  assert.equal(huge.listeners.size, 0);
});
