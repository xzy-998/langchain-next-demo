import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, transformWithEsbuild, type Plugin } from 'vite';

const PIXI_LIB = resolve(__dirname, 'node_modules', 'pixi.js', 'lib').replace(/\\/g, '/');
const fromPixi = (rel: string): string => JSON.stringify(`${PIXI_LIB}/${rel}`);

/** 运行时使用到的 CSS 命名色表，按 名称:RRGGBB 紧凑存储，供 colord 轻量替身解析 */
const CSS_COLOR_NAMES =
  'white:ffffff,bisque:ffe4c4,blue:0000ff,cadetblue:5f9ea0,chartreuse:7fff00,chocolate:d2691e,coral:ff7f50,antiquewhite:faebd7,aqua:00ffff,azure:f0ffff,whitesmoke:f5f5f5,papayawhip:ffefd5,plum:dda0dd,blanchedalmond:ffebcd,black:000000,gold:ffd700,goldenrod:daa520,gainsboro:dcdcdc,cornsilk:fff8dc,cornflowerblue:6495ed,burlywood:deb887,aquamarine:7fffd4,beige:f5f5dc,crimson:dc143c,cyan:00ffff,darkblue:00008b,darkcyan:008b8b,darkgoldenrod:b8860b,darkkhaki:bdb76b,darkgray:a9a9a9,darkgreen:006400,darkgrey:a9a9a9,peachpuff:ffdab9,darkmagenta:8b008b,darkred:8b0000,darkorchid:9932cc,darkorange:ff8c00,darkslateblue:483d8b,gray:808080,darkslategray:2f4f4f,darkslategrey:2f4f4f,deeppink:ff1493,deepskyblue:00bfff,wheat:f5deb3,firebrick:b22222,floralwhite:fffaf0,ghostwhite:f8f8ff,darkviolet:9400d3,magenta:ff00ff,green:008000,dodgerblue:1e90ff,grey:808080,honeydew:f0fff0,hotpink:ff69b4,blueviolet:8a2be2,forestgreen:228b22,lawngreen:7cfc00,indianred:cd5c5c,indigo:4b0082,fuchsia:ff00ff,brown:a52a2a,maroon:800000,mediumblue:0000cd,lightcoral:f08080,darkturquoise:00ced1,lightcyan:e0ffff,ivory:fffff0,lightyellow:ffffe0,lightsalmon:ffa07a,lightseagreen:20b2aa,linen:faf0e6,mediumaquamarine:66cdaa,lemonchiffon:fffacd,lime:00ff00,khaki:f0e68c,mediumseagreen:3cb371,limegreen:32cd32,mediumspringgreen:00fa9a,lightskyblue:87cefa,lightblue:add8e6,midnightblue:191970,lightpink:ffb6c1,mistyrose:ffe4e1,moccasin:ffe4b5,mintcream:f5fffa,lightslategray:778899,lightslategrey:778899,navajowhite:ffdead,navy:000080,mediumvioletred:c71585,powderblue:b0e0e6,palegoldenrod:eee8aa,oldlace:fdf5e6,paleturquoise:afeeee,mediumturquoise:48d1cc,mediumorchid:ba55d3,rebeccapurple:663399,lightsteelblue:b0c4de,mediumslateblue:7b68ee,thistle:d8bfd8,tan:d2b48c,orchid:da70d6,mediumpurple:9370db,purple:800080,pink:ffc0cb,skyblue:87ceeb,springgreen:00ff7f,palegreen:98fb98,red:ff0000,yellow:ffff00,slateblue:6a5acd,lavenderblush:fff0f5,peru:cd853f,palevioletred:db7093,violet:ee82ee,teal:008080,slategray:708090,slategrey:708090,aliceblue:f0f8ff,darkseagreen:8fbc8f,darkolivegreen:556b2f,greenyellow:adff2f,seagreen:2e8b57,seashell:fff5ee,tomato:ff6347,silver:c0c0c0,sienna:a0522d,lavender:e6e6fa,lightgreen:90ee90,orange:ffa500,orangered:ff4500,steelblue:4682b4,royalblue:4169e1,turquoise:40e0d0,yellowgreen:9acd32,salmon:fa8072,saddlebrown:8b4513,sandybrown:f4a460,rosybrown:bc8f8f,darksalmon:e9967a,lightgoldenrodyellow:fafad2,snow:fffafa,lightgrey:d3d3d3,lightgray:d3d3d3,dimgray:696969,dimgrey:696969,olivedrab:6b8e23,olive:808000';

/** 生成 colord 轻量替身模块源码：只覆盖 Color 类用到的 isValid() 与 rgba 解析 */
function colordShimCode(): string {
  return `
const NAMED = Object.create(null);
for (const pair of ${JSON.stringify(CSS_COLOR_NAMES)}.split(',')) {
  const i = pair.indexOf(':');
  NAMED[pair.slice(0, i)] = pair.slice(i + 1);
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function hexToRgba(hex) {
  const h = hex.length === 3 || hex.length === 4
    ? hex.split('').map((c) => c + c).join('')
    : hex;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
  return { r, g, b, a };
}
function parseAlpha(v) {
  const n = parseFloat(v);
  if (Number.isNaN(n)) return null;
  return clamp(v.endsWith('%') ? n / 100 : n, 0, 1);
}
function parseChannel(v) {
  const n = parseFloat(v);
  if (Number.isNaN(n)) return null;
  return clamp(v.endsWith('%') ? n * 2.55 : n, 0, 255);
}
function parseHsl(h, s, l) {
  const hn = ((parseFloat(h) % 360) + 360) % 360;
  const sn = clamp(parseFloat(s) / 100, 0, 1);
  const ln = clamp(parseFloat(l) / 100, 0, 1);
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  const seg = hn / 60;
  const [r1, g1, b1] = seg < 1 ? [c, x, 0] : seg < 2 ? [x, c, 0] : seg < 3 ? [0, c, x]
    : seg < 4 ? [0, x, c] : seg < 5 ? [x, 0, c] : [c, 0, x];
  return [Math.round((r1 + m) * 255), Math.round((g1 + m) * 255), Math.round((b1 + m) * 255)];
}
function parse(input) {
  if (typeof input !== 'string') return null;
  const s = input.trim().toLowerCase();
  if (s === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  if (NAMED[s]) return hexToRgba(NAMED[s]);
  let m;
  if ((m = /^#?([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(s))) {
    return hexToRgba(m[1]);
  }
  if ((m = /^rgba?\\(([^)]+)\\)$/.exec(s))) {
    const p = m[1].split(/[\\s,\\/]+/).filter(Boolean);
    if (p.length < 3) return null;
    const r = parseChannel(p[0]);
    const g = parseChannel(p[1]);
    const b = parseChannel(p[2]);
    const a = p.length > 3 ? parseAlpha(p[3]) : 1;
    if (r === null || g === null || b === null || a === null) return null;
    return { r: Math.round(r), g: Math.round(g), b: Math.round(b), a };
  }
  if ((m = /^hsla?\\(([^)]+)\\)$/.exec(s))) {
    const p = m[1].split(/[\\s,\\/]+/).filter(Boolean);
    if (p.length < 3) return null;
    const [r, g, b] = parseHsl(p[0], p[1], p[2]);
    const a = p.length > 3 ? parseAlpha(p[3]) : 1;
    if (a === null) return null;
    return { r, g, b, a };
  }
  return null;
}
export function extend() {}
export function colord(input) {
  const rgba = parse(input);
  return {
    isValid: () => !!rgba,
    get rgba() { return rgba || { r: 0, g: 0, b: 0, a: 1 }; }
  };
}
`;
}

/**
 * 播放运行时固定使用 WebGL 渲染：将自动探测中无法走到的 WebGPU / Canvas 渲染器、
 * WGSL 着色器源码、GPU 程序解析、视频纹理、像素提取系统与高级混合模式中未用到的部分
 * 替换为精简实现，避免这些仅 WebGPU 或运行时未用到的代码打入导出产物。
 */
function pixiRuntimeTrimPlugin(): Plugin {
  const prefix = '\0pixi-trim:';
  const virtuals: Record<string, string> = {
    webgpu: 'export class WebGPURenderer { async init() { throw new Error("WebGPU renderer is not included in the WebGL runtime"); } }',
    canvas: 'export class CanvasRenderer { async init() { throw new Error("Canvas renderer is not included in the WebGL runtime"); } }',
    wgsl: 'export default "";',
    gpuProgram: `
export class GpuProgram {
  constructor(options = {}) {
    this.name = options.name;
    this.vertex = options.vertex;
    this.fragment = options.fragment;
    this.structsAndGroups = { groups: [], structs: [], uniformGroups: [] };
    this.layout = [];
    this.gpuLayout = [];
  }
  static from(options) { return new GpuProgram(options); }
  destroy() {}
}
`,
    blender: `
import { extensions } from ${fromPixi('extensions/Extensions.mjs')};
import { DarkenBlend } from ${fromPixi('advanced-blend-modes/DarkenBlend.mjs')};
import { LightenBlend } from ${fromPixi('advanced-blend-modes/LightenBlend.mjs')};
import { OverlayBlend } from ${fromPixi('advanced-blend-modes/OverlayBlend.mjs')};
extensions.add(DarkenBlend, LightenBlend, OverlayBlend);
`,
    highShader: `
import { GlProgram } from ${fromPixi('rendering/renderers/gl/shader/GlProgram.mjs')};
import { GpuProgram } from ${fromPixi('rendering/renderers/gpu/shader/GpuProgram.mjs')};
import { compileHighShaderGl } from ${fromPixi('rendering/high-shader/compiler/compileHighShader.mjs')};
import { fragmentGlTemplate, vertexGlTemplate } from ${fromPixi('rendering/high-shader/defaultProgramTemplate.mjs')};
import { globalUniformsBitGl } from ${fromPixi('rendering/high-shader/shader-bits/globalUniformsBit.mjs')};
function compileHighShaderGpuProgram() { return GpuProgram.from({}); }
function compileHighShaderGlProgram({ bits, name }) {
  return new GlProgram({
    name,
    ...compileHighShaderGl({ template: { vertex: vertexGlTemplate, fragment: fragmentGlTemplate }, bits: [globalUniformsBitGl, ...bits] })
  });
}
export { compileHighShaderGlProgram, compileHighShaderGpuProgram };
`,
    blurProgram: `
import { GpuProgram } from ${fromPixi('rendering/renderers/gpu/shader/GpuProgram.mjs')};
export function generateBlurProgram() { return GpuProgram.from({}); }
`,
    extract: `
import { ExtensionType } from ${fromPixi('extensions/Extensions.mjs')};
export class ExtractSystem {
  constructor(renderer) { this._renderer = renderer; }
  destroy() { this._renderer = null; }
}
ExtractSystem.extension = { type: [ExtensionType.WebGLSystem], name: 'extract' };
`,
    textureGenerator: `
import { ExtensionType } from ${fromPixi('extensions/Extensions.mjs')};
export class GenerateTextureSystem {
  constructor(renderer) { this._renderer = renderer; }
  destroy() { this._renderer = null; }
}
GenerateTextureSystem.extension = { type: [ExtensionType.WebGLSystem], name: 'textureGenerator' };
`,
    colord: colordShimCode(),
    blurFilter: `
import { Filter } from ${fromPixi('filters/Filter.mjs')};
import { GlProgram } from ${fromPixi('rendering/renderers/gl/shader/GlProgram.mjs')};
import { TexturePool } from ${fromPixi('rendering/renderers/shared/texture/TexturePool.mjs')};
import vertex from ${fromPixi('filters/defaults/defaultFilter.vert.mjs')};
const FRAGMENT = 'in vec2 vTextureCoord; out vec4 finalColor; uniform sampler2D uTexture; uniform highp vec4 uInputSize; uniform highp vec4 uInputClamp; uniform float uDx; uniform float uDy; void main() { vec2 s = vec2(uInputSize.z * uDx, uInputSize.w * uDy); vec4 c = texture(uTexture, clamp(vTextureCoord, uInputClamp.xy, uInputClamp.zw)) * 0.227027; c += (texture(uTexture, clamp(vTextureCoord + s * 1.384615, uInputClamp.xy, uInputClamp.zw)) + texture(uTexture, clamp(vTextureCoord - s * 1.384615, uInputClamp.xy, uInputClamp.zw))) * 0.316216; c += (texture(uTexture, clamp(vTextureCoord + s * 3.230769, uInputClamp.xy, uInputClamp.zw)) + texture(uTexture, clamp(vTextureCoord - s * 3.230769, uInputClamp.xy, uInputClamp.zw))) * 0.07027; finalColor = c; }';
const glProgram = GlProgram.from({ vertex, fragment: FRAGMENT, name: 'blur-filter' });
export class BlurFilter extends Filter {
  constructor(options = {}) {
    const opts = typeof options === 'number' ? { strength: options } : options;
    super({ ...opts, glProgram, resources: { blurUniforms: { uDx: { value: 1, type: 'f32' }, uDy: { value: 0, type: 'f32' } } } });
    this._strength = 8;
    this._quality = 4;
    this.strength = opts.strength ?? 8;
    this.quality = opts.quality ?? 4;
  }
  get strength() { return this._strength; }
  set strength(value) { this._strength = Number(value) || 0; this.padding = Math.abs(this._strength) * 2 + 1; }
  get quality() { return this._quality; }
  set quality(value) { this._quality = Number(value) || 0; }
  apply(filterManager, input, output, clearMode) {
    const s = Math.abs(this._strength);
    if (s < 0.01) { filterManager.applyFilter(this, input, output, clearMode); return; }
    const uniforms = this.resources.blurUniforms.uniforms;
    const mode = this.blendMode;
    const temp = TexturePool.getSameSizeTexture(input);
    this.blendMode = 'normal';
    uniforms.uDx = s; uniforms.uDy = 0;
    filterManager.applyFilter(this, input, temp, true);
    this.blendMode = mode;
    uniforms.uDx = 0; uniforms.uDy = s;
    filterManager.applyFilter(this, temp, output, clearMode);
    TexturePool.returnTexture(temp);
  }
  destroy(destroyPrograms = false) { super.destroy(destroyPrograms); }
}
`,
    colorMatrix: `
import { Filter } from ${fromPixi('filters/Filter.mjs')};
import { GlProgram } from ${fromPixi('rendering/renderers/gl/shader/GlProgram.mjs')};
import { UniformGroup } from ${fromPixi('rendering/renderers/shared/shader/UniformGroup.mjs')};
import vertex from ${fromPixi('filters/defaults/defaultFilter.vert.mjs')};
const IDENTITY = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];
const FRAGMENT = 'in vec2 vTextureCoord; out vec4 finalColor; uniform float uColorMatrix[20]; uniform float uAlpha; uniform sampler2D uTexture; void main() { vec4 c = texture(uTexture, vTextureCoord); if (c.a > 0.0) c.rgb /= c.a; vec4 r; r.r = uColorMatrix[0]*c.r + uColorMatrix[1]*c.g + uColorMatrix[2]*c.b + uColorMatrix[3]*c.a + uColorMatrix[4]; r.g = uColorMatrix[5]*c.r + uColorMatrix[6]*c.g + uColorMatrix[7]*c.b + uColorMatrix[8]*c.a + uColorMatrix[9]; r.b = uColorMatrix[10]*c.r + uColorMatrix[11]*c.g + uColorMatrix[12]*c.b + uColorMatrix[13]*c.a + uColorMatrix[14]; r.a = uColorMatrix[15]*c.r + uColorMatrix[16]*c.g + uColorMatrix[17]*c.b + uColorMatrix[18]*c.a + uColorMatrix[19]; vec3 rgb = mix(c.rgb, r.rgb, uAlpha) * r.a; finalColor = vec4(rgb, r.a); }';
const glProgram = GlProgram.from({ vertex, fragment: FRAGMENT, name: 'color-matrix-filter' });
export class ColorMatrixFilter extends Filter {
  constructor(options = {}) {
    const colorMatrixUniforms = new UniformGroup({ uColorMatrix: { value: IDENTITY.slice(), type: 'f32', size: 20 }, uAlpha: { value: 1, type: 'f32' } });
    super({ ...options, glProgram, resources: { colorMatrixUniforms } });
    this.alpha = 1;
  }
  get matrix() { return this.resources.colorMatrixUniforms.uniforms.uColorMatrix; }
  set matrix(value) { this._load(value, false); }
  get alpha() { return this.resources.colorMatrixUniforms.uniforms.uAlpha; }
  set alpha(value) { this.resources.colorMatrixUniforms.uniforms.uAlpha = value; this.resources.colorMatrixUniforms.update(); }
  reset() { this._load(IDENTITY, false); return this; }
  _load(matrix, multiply) {
    let out = matrix;
    if (multiply) {
      const a = this.matrix; out = new Array(20);
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 5; col++) {
          let sum = col === 4 ? a[row * 5 + 4] : 0;
          for (let k = 0; k < 4; k++) sum += a[row * 5 + k] * matrix[k * 5 + col];
          out[row * 5 + col] = sum;
        }
      }
    }
    this.resources.colorMatrixUniforms.uniforms.uColorMatrix = out;
    this.resources.colorMatrixUniforms.update();
    return this;
  }
  brightness(b, multiply = false) { return this._load([b, 0, 0, 0, 0, 0, b, 0, 0, 0, 0, 0, b, 0, 0, 0, 0, 0, 1, 0], multiply); }
  saturate(amount = 0, multiply = false) { const x = amount * 2 / 3 + 1, y = (x - 1) * -0.5; return this._load([x, y, y, 0, 0, y, x, y, 0, 0, y, y, x, 0, 0, 0, 0, 0, 1, 0], multiply); }
  hue(rotation, multiply = false) {
    const r = (rotation || 0) / 180 * Math.PI, cosR = Math.cos(r), sinR = Math.sin(r), w = 1 / 3, sqrW = Math.sqrt(w);
    const a00 = cosR + (1 - cosR) * w, a01 = w * (1 - cosR) - sqrW * sinR, a02 = w * (1 - cosR) + sqrW * sinR;
    const a10 = w * (1 - cosR) + sqrW * sinR, a11 = cosR + w * (1 - cosR), a12 = w * (1 - cosR) - sqrW * sinR;
    const a20 = w * (1 - cosR) - sqrW * sinR, a21 = w * (1 - cosR) + sqrW * sinR, a22 = cosR + w * (1 - cosR);
    return this._load([a00, a01, a02, 0, 0, a10, a11, a12, 0, 0, a20, a21, a22, 0, 0, 0, 0, 0, 1, 0], multiply);
  }
  desaturate() { return this.saturate(-1); }
  contrast(amount, multiply = false) { const v = (amount || 0) + 1, o = -0.5 * (v - 1); return this._load([v, 0, 0, 0, o, 0, v, 0, 0, o, 0, 0, v, 0, o, 0, 0, 0, 1, 0], multiply); }
}
`,
    colordNames: 'export default function namesPlugin() {}',
    tinyLru: `export function lru(max = 1000) { const m = new Map(); return { has: (k) => m.has(k), get: (k) => m.get(k), set: (k, v) => { if (m.size >= max) m.delete(m.keys().next().value); m.set(k, v); return v; }, delete: (k) => m.delete(k), clear: () => m.clear() }; }`,
    canvasUtils: `export const canvasUtils = { applyPatternTransform(pattern, matrix, invert = true) { if (!matrix || !pattern || !pattern.setTransform) return; const C = globalThis.DOMMatrix; if (!C) return; const m = new C([matrix.a, matrix.b, matrix.c, matrix.d, matrix.tx, matrix.ty]); pattern.setTransform(invert ? m.inverse() : m); } };`,
    svgParser: 'export function SVGParser(svg, context) { return context; }',
    svgPath: 'export function parseSVGPath() {}',
    graphicsInit: `
import { extensions } from ${fromPixi('extensions/Extensions.mjs')};
import { GraphicsContextSystem } from ${fromPixi('scene/graphics/shared/GraphicsContextSystem.mjs')};
import { GraphicsPipe } from ${fromPixi('scene/graphics/shared/GraphicsPipe.mjs')};
extensions.add(GraphicsPipe, GraphicsContextSystem);
`,
  };

  return {
    name: 'pixi-runtime-trim',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source === 'pixi.js/advanced-blend-modes') return `${prefix}blender`;
      if (source === 'colord') return `${prefix}colord`;
      if (source === '../init.mjs' && importer && /[\\/]scene[\\/]graphics[\\/]shared[\\/]Graphics\.mjs$/.test(importer)) return `${prefix}graphicsInit`;
      if (source === 'colord/plugins/names') return `${prefix}colordNames`;
      if (source === 'tiny-lru') return `${prefix}tinyLru`;
      if (!source.endsWith('.mjs')) return null;
      if (source.endsWith('/WebGPURenderer.mjs')) return `${prefix}webgpu`;
      if (source.endsWith('/CanvasRenderer.mjs')) return `${prefix}canvas`;
      if (source.endsWith('.wgsl.mjs')) return `${prefix}wgsl`;
      if (source.endsWith('/GpuProgram.mjs')) return `${prefix}gpuProgram`;
      if (source.endsWith('/compileHighShaderToProgram.mjs')) return `${prefix}highShader`;
      if (source.endsWith('/generateBlurProgram.mjs')) return `${prefix}blurProgram`;
      if (source.endsWith('/ExtractSystem.mjs')) return `${prefix}extract`;
      if (source.endsWith('/SVGParser.mjs')) return `${prefix}svgParser`;
      if (source.endsWith('/parseSVGPath.mjs')) return `${prefix}svgPath`;
      if (source.endsWith('/GenerateTextureSystem.mjs')) return `${prefix}textureGenerator`;
      if (source.endsWith('/color-matrix/ColorMatrixFilter.mjs')) return `${prefix}colorMatrix`;
      if (source.endsWith('/blur/BlurFilter.mjs')) return `${prefix}blurFilter`;
      if (source.endsWith('/canvas/utils/canvasUtils.mjs')) return `${prefix}canvasUtils`;
      return null;
    },
    load(id) {
      if (!id.startsWith(prefix)) return null;
      const key = id.slice(prefix.length);
      return virtuals[key] ?? null;
    },
    transform(code, id) {
      // 默认高着色器模板只保留 WebGL 用到的两份，去掉 WebGPU 用到的 WGSL 模板
      if (!id.replace(/\\/g, '/').endsWith('/rendering/high-shader/defaultProgramTemplate.mjs')) return null;
      const start = code.indexOf('const vertexGlTemplate');
      if (start < 0) return null;
      const body = code.slice(start, code.indexOf('\nexport {'));
      return `"use strict";\n${body}\nexport { fragmentGlTemplate, vertexGlTemplate };\n`;
    },
  };
}

/**
 * 播放运行时的精简 pixi.js 入口：用只导出运行时实际使用类与必要注册模块的虚拟入口
 * 替换 pixi.js 全量主入口，避免把未使用的无障碍系统、DOM 容器、资源加载器、精灵表、
 * 其余默认滤镜与视频纹理打进产物（各管线模块在类模块内部自注册文本与图形管线）。
 */
function pixiSlimEntryPlugin(): Plugin {
  const virtualId = '\0pixi-slim-entry';
  const code = [
    `import { extensions } from ${fromPixi('extensions/Extensions.mjs')};`,
    `import ${fromPixi('events/init.mjs')};`,
    `import { AlphaMask } from ${fromPixi('rendering/mask/alpha/AlphaMask.mjs')};`,
    `import { ColorMask } from ${fromPixi('rendering/mask/color/ColorMask.mjs')};`,
    `import { StencilMask } from ${fromPixi('rendering/mask/stencil/StencilMask.mjs')};`,
    `import { BufferImageSource } from ${fromPixi('rendering/renderers/shared/texture/sources/BufferImageSource.mjs')};`,
    `import { CanvasSource } from ${fromPixi('rendering/renderers/shared/texture/sources/CanvasSource.mjs')};`,
    `import { ImageSource } from ${fromPixi('rendering/renderers/shared/texture/sources/ImageSource.mjs')};`,
    `import ${fromPixi('rendering/renderers/shared/texture/utils/textureFrom.mjs')};`,
    `import ${fromPixi('rendering/mask/MaskEffectManager.mjs')};`,
    `import { FilterSystem } from ${fromPixi('filters/FilterSystem.mjs')};`,
    `import { FilterPipe } from ${fromPixi('filters/FilterPipe.mjs')};`,
    `extensions.add(AlphaMask, ColorMask, StencilMask, ImageSource, CanvasSource, BufferImageSource);`,
    `extensions.add(FilterSystem, FilterPipe);`,
    `export { Application } from ${fromPixi('app/Application.mjs')};`,
    `export { BigPool } from ${fromPixi('utils/pool/PoolGroup.mjs')};`,
    `export { BlurFilter } from ${fromPixi('filters/defaults/blur/BlurFilter.mjs')};`,
    `export { CanvasSource, ImageSource };`,
    `export { ColorMatrixFilter } from ${fromPixi('filters/defaults/color-matrix/ColorMatrixFilter.mjs')};`,
    `export { Container } from ${fromPixi('scene/container/Container.mjs')};`,
    `export { FillGradient } from ${fromPixi('scene/graphics/shared/fill/FillGradient.mjs')};`,
    `export { Graphics } from ${fromPixi('scene/graphics/shared/Graphics.mjs')};`,
    `export { Point } from ${fromPixi('maths/point/Point.mjs')};`,
    `export { Rectangle } from ${fromPixi('maths/shapes/Rectangle.mjs')};`,
    `export { Sprite } from ${fromPixi('scene/sprite/Sprite.mjs')};`,
    `export { Text } from ${fromPixi('scene/text/Text.mjs')};`,
    `export { TextStyle } from ${fromPixi('scene/text/TextStyle.mjs')};`,
    `export { Texture } from ${fromPixi('rendering/renderers/shared/texture/Texture.mjs')};`,
    `export { TexturePool } from ${fromPixi('rendering/renderers/shared/texture/TexturePool.mjs')};`,
  ].join('\n');

  return {
    name: 'pixi-slim-entry',
    enforce: 'pre',
    resolveId(source) {
      return source === 'pixi.js' ? virtualId : null;
    },
    load(id) {
      return id === virtualId ? code : null;
    },
  };
}

/**
 * 播放样式独立输出：运行时构建时把 PLAYER_STYLES 从脚本中剥离，
 * 压缩为单独的 pixi-lowcode-runtime.css 由导出 HTML 内联到 style 标签；
 * 编辑器内嵌预览仍直接使用源码中的完整样式定义。
 */
function runtimeCssExtractPlugin(): Plugin {
  const sourceFile = resolve(__dirname, 'src', 'runtime', 'styles.ts');
  const pattern = /(export const PLAYER_STYLES = `)([\s\S]*?)(`;)/;
  return {
    name: 'runtime-css-extract',
    apply: 'build',
    async generateBundle() {
      const source = readFileSync(sourceFile, 'utf8');
      const match = source.match(pattern);
      if (!match) return;
      const result = await transformWithEsbuild(match[2], 'player-styles.css', { loader: 'css', minify: true });
      this.emitFile({ type: 'asset', fileName: 'pixi-lowcode-runtime.css', source: result.code.trim() });
    },
    transform(code, id) {
      if (!id.replace(/\\/g, '/').endsWith('/src/runtime/styles.ts')) return null;
      if (!pattern.test(code)) return null;
      return { code: code.replace(pattern, (_all, head, _css, tail) => `${head}${tail}`), map: null };
    },
  };
}

/**
 * 私有属性混淆：对压缩后的运行时做二次压缩，把单下划线开头的内部属性一致重命名，
 * 进一步缩减体积；动态字符串引用的 GC 集合键与双下划线调试接口保持原名。
 */
function runtimePropManglePlugin(): Plugin {
  return {
    name: 'runtime-prop-mangle',
    apply: 'build',
    enforce: 'post',
    async generateBundle(_options, bundle) {
      for (const item of Object.values(bundle)) {
        if (item.type !== 'chunk' || !item.fileName.endsWith('.js')) continue;
        const result = await transformWithEsbuild(item.code, item.fileName, {
          loader: 'js',
          minify: true,
          target: 'esnext',
          mangleProps: /^_[^_]/,
          reserveProps: /^_gpuRenderTargetHash$/,
        });
        item.code = result.code;
      }
    },
  };
}

export default defineConfig({
  plugins: [pixiSlimEntryPlugin(), pixiRuntimeTrimPlugin(), runtimeCssExtractPlugin(), runtimePropManglePlugin()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  // 构建独立播放运行时给导出 HTML 内联使用，打包进 PixiJS 全部依赖。
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    outDir: 'public/runtime',
    emptyOutDir: true,
    minify: 'esbuild',
    target: 'es2020',
    cssCodeSplit: false,
    assetsInlineLimit: 0,
    lib: {
      entry: resolve(__dirname, 'src/runtime/export-entry.ts'),
      name: 'PixiLowcode',
      formats: ['iife'],
      fileName: () => 'pixi-lowcode-runtime.js',
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        extend: false,
      },
    },
  },
});
