/**
 * 独立 HTML 导出模块（src/shared/exportHtml.ts）单元测试：
 * 覆盖 escapeHtml、safeJsonForScript、toBootOptions、buildExportHtml 与 utf8ByteLength，
 * 重点验证转义安全（script 标签逃逸、XSS 注入）、导出文档结构、JSON 往返与字节计数。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import {
  escapeHtml,
  safeJsonForScript,
  toBootOptions,
  buildExportHtml,
  utf8ByteLength,
  type BuildExportInput,
} from '../src/shared/exportHtml';
import type { ExportOptions, Page, Project, TextNode } from '../src/shared/types';

const FIXED_TEXT_NODE: TextNode = {
  id: 'n_text_1',
  type: 'text',
  name: '标题文本',
  x: 120,
  y: 80,
  width: 640,
  height: 96,
  rotation: 0,
  scaleX: 1,
  scaleY: 1,
  skewX: 0,
  skewY: 0,
  opacity: 1,
  visible: true,
  locked: false,
  blendMode: 'normal',
  shadow: { enabled: false, color: '#000000', blur: 0, offsetX: 0, offsetY: 0, opacity: 0.2 },
  filters: { blur: 0, brightness: 1, saturation: 1, hue: 0 },
  animations: [],
  interactions: [],
  text: '帧演工坊 · 演示标题',
  style: {
    fontFamily: 'sans-serif',
    fontSize: 48,
    fontWeight: 600,
    italic: false,
    color: '#16211F',
    align: 'left',
    valign: 'top',
    lineHeight: 1.4,
    letterSpacing: 0,
    wrap: true,
    strokeColor: '#FFFFFF',
    strokeWidth: 0,
  },
  padding: 8,
  background: { type: 'none', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
  radius: 12,
  counter: null,
};

function makePage(text: string): Page {
  return {
    id: 'page_1',
    name: '封面',
    background: {
      type: 'solid',
      color: '#F7F8F5',
      color2: '#E8F0EC',
      angle: 135,
      imageAssetId: '',
      imageFit: 'cover',
      overlayColor: '#0E1B1C',
      overlayOpacity: 0,
    },
    nodes: [{ ...FIXED_TEXT_NODE, text }],
    transition: { type: 'fade', duration: 420, easing: 'easeInOutCubic' },
    interactions: [],
    notes: '演讲备注',
    autoAdvanceSec: 0,
    narration: null,
  };
}

function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    schema: 'pixi-lowcode/v1',
    id: 'proj_test_1',
    name: '测试演示项目',
    description: '用于导出 HTML 的固定测试项目',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    canvas: { width: 1920, height: 1080 },
    pages: [makePage('帧演工坊 · 演示标题')],
    assets: [],
    variables: [],
    settings: { defaultTransition: { type: 'fade', duration: 420, easing: 'easeInOutCubic' } },
    ...overrides,
  };
}

const BASE_OPTIONS: ExportOptions = {
  title: '演示标题',
  showControls: true,
  enableKeyboard: true,
  showProgress: true,
  loopPages: false,
  includeNotes: false,
};

const DUMMY_RUNTIME = 'window.PixiLowcode = { boot: function () { /* dummy runtime */ } };';

function makeInput(overrides: Partial<BuildExportInput> = {}): BuildExportInput {
  return {
    project: makeProject(),
    runtimeCode: DUMMY_RUNTIME,
    options: BASE_OPTIONS,
    ...overrides,
  };
}

/** 从导出 HTML 中提取指定 id 的内联脚本内容 */
function extractScriptById(html: string, id: string): string {
  const pattern = new RegExp(`<script id="${id}"[^>]*>([\\s\\S]*?)<\\/script>`);
  const match = pattern.exec(html);
  assert.ok(match, `未找到 id 为 ${id} 的内联脚本`);
  return match[1];
}

function countMatches(text: string, pattern: RegExp): number {
  return text.match(pattern)?.length ?? 0;
}

const SCRIPT_OPEN = /<script\b/gi;
const SCRIPT_CLOSE = /<\/script\s*>/gi;

// ---------------------------------------------------------------------------
// escapeHtml
// ---------------------------------------------------------------------------

test('escapeHtml 转义 & < > " \' 五种特殊字符', () => {
  const input = `<a href="x" title='y'>&</a>`;
  assert.equal(escapeHtml(input), '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;');
});

test('escapeHtml 先转义 & 避免已存在的实体被误还原', () => {
  assert.equal(escapeHtml('&lt;'), '&amp;lt;');
  assert.equal(escapeHtml('&amp;'), '&amp;amp;');
  assert.equal(escapeHtml('&#39;'), '&amp;#39;');
});

test('escapeHtml 保留中文、emoji 与普通文本不变', () => {
  const text = '帧演工坊 2026 🎬 Hello, world! 100%';
  assert.equal(escapeHtml(text), text);
});

test('escapeHtml 对空字符串、null 与 undefined 返回空字符串', () => {
  assert.equal(escapeHtml(''), '');
  assert.equal(escapeHtml(null as unknown as string), '');
  assert.equal(escapeHtml(undefined as unknown as string), '');
});

// ---------------------------------------------------------------------------
// safeJsonForScript
// ---------------------------------------------------------------------------

test('safeJsonForScript 输出可被 JSON.parse 还原为等价对象', () => {
  const value = {
    name: '帧演 "工坊" \\ 演示',
    lines: '第一行\n第二行\t结束',
    emoji: '🎬🎞️',
    nested: { list: [1, 2, 3], flag: true, empty: null },
  };
  const output = safeJsonForScript(value);
  assert.deepEqual(JSON.parse(output), value);
});

test('safeJsonForScript 将 < > & 转为 Unicode 转义且不残留字面字符', () => {
  const value = { html: '<div class="a">&</div>' };
  const output = safeJsonForScript(value);
  assert.ok(!output.includes('<'), '输出不应包含字面 <');
  assert.ok(!output.includes('>'), '输出不应包含字面 >');
  assert.ok(!output.includes('&'), '输出不应包含字面 &');
  assert.ok(output.includes('\\u003cdiv'));
  assert.ok(output.includes('\\u003e'));
  assert.ok(output.includes('\\u0026'));
  assert.deepEqual(JSON.parse(output), value);
});

test('safeJsonForScript 阻止 </script><script> 注入逃逸且可往返解析', () => {
  const payload = { text: '前文</script><script>alert(1)</script>后文' };
  const output = safeJsonForScript(payload);
  assert.doesNotMatch(output, /<\/script/i);
  assert.doesNotMatch(output, /<script/i);
  assert.ok(!output.includes('alert(1)</script>'));
  assert.deepEqual(JSON.parse(output), payload);
});

test('safeJsonForScript 转义 U+2028 与 U+2029 行分隔符', () => {
  const value = { text: '行一\u2028行二\u2029行三' };
  const output = safeJsonForScript(value);
  assert.ok(output.includes('\\u2028'));
  assert.ok(output.includes('\\u2029'));
  assert.ok(!output.includes('\u2028'));
  assert.ok(!output.includes('\u2029'));
  assert.deepEqual(JSON.parse(output), value);
});

test('safeJsonForScript 支持字符串、数字、布尔、null 与数组等顶层值', () => {
  assert.equal(safeJsonForScript(42), '42');
  assert.equal(safeJsonForScript(true), 'true');
  assert.equal(safeJsonForScript(null), 'null');
  assert.equal(safeJsonForScript('</script>'), '"\\u003c/script\\u003e"');
  const parsedArray = JSON.parse(safeJsonForScript([1, '<b>', '帧'])) as unknown[];
  assert.deepEqual(parsedArray, [1, '<b>', '帧']);
});

// ---------------------------------------------------------------------------
// toBootOptions
// ---------------------------------------------------------------------------

test('toBootOptions 完整映射播放选项且 previewMode 固定为 false', () => {
  const result = toBootOptions(BASE_OPTIONS);
  assert.deepEqual(result, {
    showControls: true,
    enableKeyboard: true,
    showProgress: true,
    loopPages: false,
    includeNotes: false,
    previewMode: false,
  });
});

test('toBootOptions 对相反布尔值逐项透传', () => {
  const options: ExportOptions = {
    title: '任意标题',
    showControls: false,
    enableKeyboard: false,
    showProgress: false,
    loopPages: true,
    includeNotes: true,
  };
  assert.deepEqual(toBootOptions(options), {
    showControls: false,
    enableKeyboard: false,
    showProgress: false,
    loopPages: true,
    includeNotes: true,
    previewMode: false,
  });
});

test('toBootOptions 只返回预期键集合且不修改输入选项', () => {
  const options: ExportOptions = { ...BASE_OPTIONS, loopPages: true };
  const snapshot: ExportOptions = { ...options };
  const result = toBootOptions(options);

  assert.deepEqual(
    Object.keys(result).sort(),
    ['enableKeyboard', 'includeNotes', 'loopPages', 'previewMode', 'showControls', 'showProgress'].sort(),
  );
  assert.ok(!('title' in result), '启动配置不应包含 title 字段');
  assert.deepEqual(options, snapshot);
});

// ---------------------------------------------------------------------------
// buildExportHtml
// ---------------------------------------------------------------------------

test('buildExportHtml 生成完整 HTML 文档骨架与三个挂载点', () => {
  const html = buildExportHtml(makeInput());

  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.trimEnd().endsWith('</html>'));
  assert.ok(html.includes('<html lang="zh-CN">'));
  assert.ok(html.includes('<meta charset="utf-8">'));
  assert.ok(html.includes('name="viewport"'));
  assert.ok(html.includes('id="plc-root"'));
  assert.ok(html.includes('id="plc-project"'));
  assert.ok(html.includes('id="plc-options"'));
  assert.ok(html.includes('<noscript>'));
  assert.equal(countMatches(html, SCRIPT_OPEN), 4);
  assert.equal(countMatches(html, SCRIPT_CLOSE), 4);
});

test('buildExportHtml 标题转义 HTML 并去除首尾空白', () => {
  const options: ExportOptions = {
    ...BASE_OPTIONS,
    title: '  年度 <总结> & "展望" \'2026\'  ',
  };
  const html = buildExportHtml(makeInput({ options }));
  const expected = '年度 &lt;总结&gt; &amp; &quot;展望&quot; &#39;2026&#39;';

  assert.ok(html.includes(`<title>${expected}</title>`));
  assert.ok(
    html.includes(`<div class="plc-boot-fallback-title">${expected}</div>`),
    '启动兜底标题也应转义并同步显示',
  );
  assert.ok(!html.includes('<title>  年度'));
  assert.ok(!html.includes('<总结>'));
});

test('buildExportHtml 标题为空时依次回退到项目名称与默认标题', () => {
  const fromProjectName = buildExportHtml(
    makeInput({
      project: makeProject({ name: '项目 <名称> & 测试' }),
      options: { ...BASE_OPTIONS, title: '' },
    }),
  );
  assert.ok(fromProjectName.includes('<title>项目 &lt;名称&gt; &amp; 测试</title>'));

  const fromDefault = buildExportHtml(
    makeInput({
      project: makeProject({ name: '' }),
      options: { ...BASE_OPTIONS, title: '' },
    }),
  );
  assert.ok(fromDefault.includes('<title>帧演演示</title>'));
});

test('buildExportHtml 内联项目与启动选项 JSON 可提取并解析回等价内容', () => {
  const project = makeProject({
    name: '带 <标签> & 中文的项目',
    pages: [makePage('正文包含 "引号" 与 \\ 反斜杠')],
  });
  const options: ExportOptions = { ...BASE_OPTIONS, loopPages: true, includeNotes: true };
  const html = buildExportHtml(makeInput({ project, options }));

  const projectJson = extractScriptById(html, 'plc-project');
  const optionsJson = extractScriptById(html, 'plc-options');

  assert.deepEqual(JSON.parse(projectJson), project);
  assert.deepEqual(JSON.parse(optionsJson), toBootOptions(options));
});

test('buildExportHtml 原样注入自定义运行时并按顺序包含启动调用', () => {
  const runtimeMarker = '/* RUNTIME_MARKER_9F3A */\nwindow.__PIXI_DUMMY__ = true;';
  const html = buildExportHtml(makeInput({ runtimeCode: runtimeMarker }));

  assert.ok(html.includes(runtimeMarker), '自定义运行时源码应原样内联');
  assert.equal(countMatches(html, /RUNTIME_MARKER_9F3A/g), 1);
  assert.ok(html.includes('window.PixiLowcode.boot();'));
  assert.ok(html.includes("window.PixiLowcode.boot !== 'function'"));

  const projectIndex = html.indexOf('id="plc-project"');
  const optionsIndex = html.indexOf('id="plc-options"');
  const runtimeIndex = html.indexOf(runtimeMarker);
  const bootIndex = html.indexOf('window.PixiLowcode.boot();');
  assert.ok(projectIndex >= 0 && optionsIndex > projectIndex);
  assert.ok(runtimeIndex > optionsIndex);
  assert.ok(bootIndex > runtimeIndex);
});

test('buildExportHtml 项目文本中的 </script> 不会提前闭合脚本标签', () => {
  const maliciousText = '前文</script><script>alert(1)</script>后文';
  const project = makeProject({ pages: [makePage(maliciousText)] });
  const html = buildExportHtml(makeInput({ project }));

  assert.equal(countMatches(html, SCRIPT_OPEN), 4);
  assert.equal(countMatches(html, SCRIPT_CLOSE), 4);
  assert.ok(!html.includes('</script><script>alert(1)</script>'));
  assert.ok(html.includes('\\u003c/script\\u003e\\u003cscript\\u003ealert(1)\\u003c/script\\u003e'));

  const parsed = JSON.parse(extractScriptById(html, 'plc-project')) as Project;
  const firstNode = parsed.pages[0].nodes[0];
  assert.ok(firstNode.type === 'text', '提取出的首个节点应为文本节点');
  assert.equal(firstNode.text, maliciousText);
});

test('buildExportHtml 标题中的 HTML 注入不产生额外脚本标签', () => {
  const options: ExportOptions = {
    ...BASE_OPTIONS,
    title: '标题</title><script>window.__PWNED__ = true</script>',
  };
  const html = buildExportHtml(makeInput({ options }));

  assert.equal(countMatches(html, SCRIPT_OPEN), 4);
  assert.equal(countMatches(html, SCRIPT_CLOSE), 4);
  assert.ok(!html.includes('<script>window.__PWNED__ = true</script>'));
  assert.ok(html.includes('<title>标题&lt;/title&gt;&lt;script&gt;window.__PWNED__ = true&lt;/script&gt;</title>'));
});

test('buildExportHtml 运行时源码中的 </script>（含大小写）被安全转义', () => {
  const runtimeCode = `window.__END__ = '</script>';
window.__UPPER_END__ = '</SCRIPT>';
window.__MIXED_END__ = '</ScRiPt>';`;
  const html = buildExportHtml(makeInput({ runtimeCode }));

  assert.ok(html.includes("window.__END__ = '<\\/script>';"));
  assert.ok(html.includes("window.__UPPER_END__ = '<\\/script>';"));
  assert.ok(html.includes("window.__MIXED_END__ = '<\\/script>';"));
  assert.equal(countMatches(html, SCRIPT_CLOSE), 4);
  assert.ok(!html.includes("'</script>'"));
  assert.ok(!html.includes("'</SCRIPT>'"));
});

test('buildExportHtml 输出不包含外部 http(s) 资源引用', () => {
  const html = buildExportHtml(makeInput({ runtimeCode: '/* dummy */' }));

  assert.doesNotMatch(html, /https?:\/\//i);
  assert.doesNotMatch(html, /<(?:script|link|img|iframe|audio|video|source)\b[^>]*\b(?:src|href)\s*=/i);
  assert.doesNotMatch(html, /\b(?:src|href)\s*=\s*["']?https?:/i);
  assert.doesNotMatch(html, /url\s*\(/i);
});

test('buildExportHtml 运行时代码为空或纯空白时抛出明确错误', () => {
  const message = '播放运行时尚未构建，请先执行 build:runtime 后再导出';
  assert.throws(() => buildExportHtml(makeInput({ runtimeCode: '' })), (error: unknown) => {
    return error instanceof Error && error.message === message;
  });
  assert.throws(() => buildExportHtml(makeInput({ runtimeCode: '   \n\t  ' })), new RegExp(message));
  assert.throws(() => buildExportHtml(makeInput({ runtimeCode: undefined as unknown as string })), /播放运行时尚未构建/);
});

test('buildExportHtml 项目缺失或 pages 非数组时抛出错误', () => {
  assert.throws(
    () => buildExportHtml(makeInput({ project: null as unknown as Project })),
    /项目数据不完整/,
  );
  assert.throws(
    () => buildExportHtml(makeInput({ project: makeProject({ pages: null as unknown as Page[] }) })),
    /项目数据不完整/,
  );
  assert.throws(
    () => buildExportHtml(makeInput({ project: makeProject({ pages: {} as unknown as Page[] }) })),
    /项目数据不完整/,
  );
});

// ---------------------------------------------------------------------------
// utf8ByteLength
// ---------------------------------------------------------------------------

test('utf8ByteLength 按 UTF-8 规则计算 ASCII、中文与 emoji 字节数', () => {
  assert.equal(utf8ByteLength(''), 0);
  assert.equal(utf8ByteLength('abc'), 3);
  assert.equal(utf8ByteLength('帧'), 3);
  assert.equal(utf8ByteLength('帧演工坊'), 12);
  assert.equal(utf8ByteLength('🎬'), 4);
  assert.equal(utf8ByteLength('帧🎬'), 7);
  assert.equal(utf8ByteLength('é'), 2);
  assert.equal(utf8ByteLength('€'), 3);
  assert.equal(utf8ByteLength('𝄞'), 4);
});

test('utf8ByteLength 与 Buffer.byteLength 对多种字符串一致', () => {
  const samples = [
    '',
    'hello world',
    '帧演工坊',
    '🎬🎞️',
    '混合 text 123',
    'é€𝄞',
    '\u0000\u007f\u0080\u07ff\u0800\uffff',
    '\ud800',
  ];
  for (const sample of samples) {
    assert.equal(utf8ByteLength(sample), Buffer.byteLength(sample, 'utf8'), `字节数不一致: ${JSON.stringify(sample)}`);
  }
});
