/**
 * 导出增强模块（src/lib/exportExtras.ts）单元测试：
 * 覆盖导出体积拆分与素材警告、iframe 嵌入代码转义与尺寸限制、
 * 打印页（PDF）文档生成与安全转义、逐页 PNG 文件名以及字节格式化。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNode, createProject } from '../src/shared/defaults';
import { utf8ByteLength } from '../src/shared/exportHtml';
import {
  EMBED_DEFAULT_HEIGHT,
  EMBED_DEFAULT_URL,
  EMBED_DEFAULT_WIDTH,
  EMBED_MAX_HEIGHT,
  EMBED_MAX_WIDTH,
  EMBED_MIN_HEIGHT,
  EMBED_MIN_WIDTH,
  EXPORT_ASSET_WARN_BYTES,
  EXPORT_AUDIO_WARN_BYTES,
  EXPORT_TOTAL_WARN_BYTES,
  analyzeExportSize,
  buildEmbedSnippet,
  buildPngFileName,
  buildPrintSheetHtml,
  formatBytes,
} from '../src/lib/exportExtras';
import type { Asset, BranchAction, Interaction, Project } from '../src/shared/types';

function makeImageAsset(id: string, name: string, payload: string): Asset {
  return {
    id,
    name,
    kind: 'image',
    mime: 'image/png',
    dataUrl: `data:image/png;base64,${payload}`,
  };
}

function makeAudioAsset(id: string, name: string, payload: string): Asset {
  return {
    id,
    name,
    kind: 'audio',
    mime: 'audio/mpeg',
    dataUrl: `data:audio/mpeg;base64,${payload}`,
  };
}

function makeSizeOnlyAsset(id: string, name: string, kind: 'image' | 'audio', size: number): Asset {
  return {
    id,
    name,
    kind,
    mime: kind === 'image' ? 'image/png' : 'audio/mpeg',
    dataUrl: '',
    size,
  };
}

function makeBranchAction(): BranchAction {
  return {
    id: 'ac_branch',
    type: 'branch',
    condition: { variable: 'score', operator: 'gt', value: '60' },
    then: [{ id: 'ac_then', type: 'playAudio', assetId: 'audio_page', loop: false }],
    else: [{ id: 'ac_else', type: 'wait', duration: 200 }],
  };
}

function makeInteraction(id: string, actions: Interaction['actions']): Interaction {
  return { id, event: 'click', actions, condition: null, enabled: true };
}

function makeAnalysisProject(): Project {
  const project = createProject('导出体积分析测试');
  const page = project.pages[0];
  page.name = '封面';
  page.background = { ...page.background, type: 'image', imageAssetId: 'img_bg' };
  page.narration = { assetId: 'audio_narration', autoplay: true, loop: false };
  page.interactions = [makeInteraction('in_page', [makeBranchAction()])];

  const imageNode = createNode('image', { id: 'node_image', assetId: 'img_node' });
  const nestedImage = createNode('image', { id: 'node_nested_image', assetId: 'img_group' });
  const groupNode = createNode('group', { id: 'node_group', children: [nestedImage] });
  const buttonNode = createNode('button', {
    id: 'node_button',
    interactions: [
      makeInteraction('in_button', [{ id: 'ac_btn_audio', type: 'playAudio', assetId: 'audio_node', loop: true }]),
    ],
  });
  page.nodes.push(imageNode, groupNode, buttonNode);

  project.assets = [
    makeImageAsset('img_bg', '背景图', 'A'.repeat(40)),
    makeImageAsset('img_node', '节点图片', 'B'.repeat(60)),
    makeImageAsset('img_group', '分组内图片', 'C'.repeat(80)),
    makeImageAsset('img_unused', '未使用图片', 'D'.repeat(100)),
    makeSizeOnlyAsset('img_large', '大型照片', 'image', 400 * 1024),
    makeAudioAsset('audio_page', '页面交互音频', 'E'.repeat(120)),
    makeAudioAsset('audio_node', '按钮交互音频', 'F'.repeat(140)),
    makeAudioAsset('audio_narration', '旁白音频', 'G'.repeat(160)),
    makeAudioAsset('audio_unused', '未使用音频', 'H'.repeat(180)),
    makeSizeOnlyAsset('audio_large', '大型背景音乐', 'audio', 350 * 1024),
  ];
  return project;
}

// ---------------------------------------------------------------------------
// analyzeExportSize
// ---------------------------------------------------------------------------

test('analyzeExportSize 识别页面背景、图片节点、分组子节点、旁白与分支交互引用的素材', () => {
  const project = makeAnalysisProject();
  const breakdown = analyzeExportSize(project, 0, '');
  const byId = new Map(breakdown.assets.map((item) => [item.id, item]));

  assert.equal(breakdown.assets.length, 10);
  for (const id of ['img_bg', 'img_node', 'img_group', 'audio_page', 'audio_node', 'audio_narration']) {
    assert.equal(byId.get(id)?.used, true, `${id} 应识别为已引用`);
  }
  for (const id of ['img_unused', 'img_large', 'audio_unused', 'audio_large']) {
    assert.equal(byId.get(id)?.used, false, `${id} 应识别为未引用`);
  }
  assert.deepEqual(
    breakdown.unusedAssets.map((item) => item.id).sort(),
    ['audio_large', 'audio_unused', 'img_large', 'img_unused'].sort(),
  );
  assert.equal(breakdown.assets.find((item) => item.id === 'img_large')?.bytes, 400 * 1024);
  assert.equal(breakdown.assets.find((item) => item.id === 'audio_large')?.bytes, 350 * 1024);
});

test('analyzeExportSize 按 dataUrl 统计素材字节并保留 size 回退', () => {
  const project = makeAnalysisProject();
  const breakdown = analyzeExportSize(project, 0, 'runtime-code');

  const imageAssets = project.assets.filter((asset) => asset.kind === 'image');
  const audioAssets = project.assets.filter((asset) => asset.kind === 'audio');
  const expectedImageBytes = imageAssets.reduce((sum, asset) => {
    return sum + (asset.dataUrl ? utf8ByteLength(asset.dataUrl) : asset.size ?? 0);
  }, 0);
  const expectedAudioBytes = audioAssets.reduce((sum, asset) => {
    return sum + (asset.dataUrl ? utf8ByteLength(asset.dataUrl) : asset.size ?? 0);
  }, 0);

  assert.equal(breakdown.imageBytes, expectedImageBytes);
  assert.equal(breakdown.audioBytes, expectedAudioBytes);
  const bg = breakdown.assets.find((item) => item.id === 'img_bg');
  assert.equal(bg?.bytes, utf8ByteLength(project.assets[0].dataUrl));
});

test('analyzeExportSize 计算运行时、项目序列化与其他开销，负数归零', () => {
  const project = makeAnalysisProject();
  const runtimeCode = 'window.PixiLowcode = { boot: function () {} };';
  const breakdown = analyzeExportSize(project, 0, runtimeCode);
  const expectedRuntime = utf8ByteLength(runtimeCode);
  const expectedProject = utf8ByteLength(JSON.stringify(project));

  assert.equal(breakdown.runtimeBytes, expectedRuntime);
  assert.equal(breakdown.projectBytes, expectedProject);
  assert.equal(breakdown.otherBytes, 0);

  const total = expectedRuntime + expectedProject + breakdown.imageBytes + breakdown.audioBytes + 777;
  assert.equal(analyzeExportSize(project, total, runtimeCode).otherBytes, 777);
  assert.equal(analyzeExportSize(project, total, runtimeCode).totalBytes, total);
});

test('analyzeExportSize 在总大小超 4MB、单个素材超 300KB 时给出警告', () => {
  const project = makeAnalysisProject();
  const total = EXPORT_TOTAL_WARN_BYTES + 1;
  const breakdown = analyzeExportSize(project, total, 'runtime');
  const allWarnings = breakdown.warnings.join('\n');

  assert.ok(breakdown.warnings.length >= 4);
  assert.ok(breakdown.warnings.some((warning) => warning.includes('超过 4.0 MB') && warning.includes(formatBytes(total))));
  assert.ok(breakdown.warnings.some((warning) => warning.includes('大型背景音乐') && warning.includes('350.0 KB')));
  assert.ok(breakdown.warnings.some((warning) => warning.includes('大型照片') && warning.includes('400.0 KB')));
  assert.ok(!breakdown.warnings.some((warning) => warning.includes('背景图') && warning.includes('体积偏大')));
  assert.ok(breakdown.warnings.some((warning) => warning.includes('4 个素材未被页面引用')));
  assert.ok(allWarnings.includes('img') || allWarnings.includes('未使用'));
});

test('单个素材大小刚好等于 300KB 不触发体积警告，超过才提示', () => {
  const project = createProject('素材阈值测试');
  project.assets = [
    makeSizeOnlyAsset('img_ok', '刚好三百KB', 'image', EXPORT_ASSET_WARN_BYTES),
    makeSizeOnlyAsset('img_over', '超过三百KB', 'image', EXPORT_ASSET_WARN_BYTES + 1),
  ];
  const breakdown = analyzeExportSize(project, 100, '');
  const warnings = breakdown.warnings.join('\n');
  assert.ok(!warnings.includes('素材「刚好三百KB」'));
  assert.ok(warnings.includes('素材「超过三百KB」'));
});

test('analyzeExportSize 对未使用素材提示会被一起打包，并汇总音频体积警告', () => {
  const project = createProject('音频与未使用素材测试');
  project.assets = [
    { ...makeAudioAsset('audio_used', '旁白', 'A'.repeat(10)), size: EXPORT_AUDIO_WARN_BYTES },
    makeSizeOnlyAsset('audio_huge', '超长背景音乐', 'audio', EXPORT_AUDIO_WARN_BYTES + 1),
  ];
  project.pages[0].narration = { assetId: 'audio_used', autoplay: false, loop: false };
  // 使用 dataUrl 优先，需要清空 dataUrl 才能让 size 生效
  project.assets[0].dataUrl = '';

  const breakdown = analyzeExportSize(project, 200, '');
  assert.equal(breakdown.audioBytes, EXPORT_AUDIO_WARN_BYTES * 2 + 1);
  assert.equal(breakdown.unusedAssets.length, 1);
  assert.equal(breakdown.unusedAssets[0].id, 'audio_huge');
  assert.ok(breakdown.warnings.some((warning) => warning.includes('未被页面引用') && warning.includes('超长背景音乐')));
  assert.ok(breakdown.warnings.some((warning) => warning.includes('音频素材合计') && warning.includes('2.0 MB')));
});

test('analyzeExportSize 无素材且体积很小时不产生警告', () => {
  const project = createProject('空素材项目');
  project.assets = [];
  const breakdown = analyzeExportSize(project, 128, 'console.log(1);');
  assert.deepEqual(breakdown.assets, []);
  assert.deepEqual(breakdown.unusedAssets, []);
  assert.deepEqual(breakdown.warnings, []);
  assert.equal(breakdown.imageBytes, 0);
  assert.equal(breakdown.audioBytes, 0);
  assert.equal(breakdown.otherBytes, 0);
});

// ---------------------------------------------------------------------------
// buildEmbedSnippet
// ---------------------------------------------------------------------------

test('buildEmbedSnippet 默认生成 960×540 的全屏懒加载 iframe 代码', () => {
  assert.equal(
    buildEmbedSnippet(),
    `<iframe src="pixi-demo.html" width="960" height="540" title="帧演演示" style="border:0;max-width:100%" allow="fullscreen" allowfullscreen loading="lazy"></iframe>`,
  );
  assert.equal(EMBED_DEFAULT_URL, 'pixi-demo.html');
  assert.equal(EMBED_DEFAULT_WIDTH, 960);
  assert.equal(EMBED_DEFAULT_HEIGHT, 540);
});

test('buildEmbedSnippet 转义地址与标题中的 & < > " \' 字符', () => {
  const snippet = buildEmbedSnippet({
    url: '  https://example.com/demo.html?a=1&b="2"&c=<tag>  ',
    width: 1280,
    height: 720,
    title: '年度 <总结> & "展望" \'2026\'',
    allowFullscreen: true,
  });
  assert.ok(snippet.includes('src="https://example.com/demo.html?a=1&amp;b=&quot;2&quot;&amp;c=&lt;tag&gt;"'));
  assert.ok(snippet.includes('title="年度 &lt;总结&gt; &amp; &quot;展望&quot; &#39;2026&#39;"'));
  assert.ok(snippet.includes('width="1280"'));
  assert.ok(snippet.includes('height="720"'));
  assert.ok(snippet.includes('style="border:0;max-width:100%"'));
  assert.ok(snippet.includes('allow="fullscreen" allowfullscreen loading="lazy"'));
  assert.ok(!snippet.includes('<总结>'));
  assert.ok(!snippet.includes('c=<tag>'));
  assert.ok(!snippet.includes('src="  https'));
});

test('buildEmbedSnippet 对空地址回退默认文件名，对异常尺寸回退默认值', () => {
  assert.ok(buildEmbedSnippet({ url: '   ' }).includes('src="pixi-demo.html"'));
  assert.ok(buildEmbedSnippet({ url: undefined }).includes('src="pixi-demo.html"'));
  const fallback = buildEmbedSnippet({ width: Number.NaN, height: Number.POSITIVE_INFINITY });
  assert.ok(fallback.includes('width="960"'));
  assert.ok(fallback.includes('height="540"'));
});

test('buildEmbedSnippet 把尺寸夹在合理范围内', () => {
  const tiny = buildEmbedSnippet({ width: 10, height: 1 });
  assert.ok(tiny.includes(`width="${EMBED_MIN_WIDTH}"`));
  assert.ok(tiny.includes(`height="${EMBED_MIN_HEIGHT}"`));

  const huge = buildEmbedSnippet({ width: 99999, height: 99999 });
  assert.ok(huge.includes(`width="${EMBED_MAX_WIDTH}"`));
  assert.ok(huge.includes(`height="${EMBED_MAX_HEIGHT}"`));

  const fractional = buildEmbedSnippet({ width: 959.6, height: 539.4 });
  assert.ok(fractional.includes('width="960"'));
  assert.ok(fractional.includes('height="539"'));
});

test('buildEmbedSnippet 关闭全屏时省略 allow 与 allowfullscreen 属性', () => {
  const snippet = buildEmbedSnippet({ allowFullscreen: false });
  assert.ok(!snippet.includes('allow="fullscreen"'));
  assert.ok(!snippet.includes('allowfullscreen'));
  assert.ok(snippet.includes('loading="lazy"'));
  assert.ok(snippet.includes('style="border:0;max-width:100%"'));
});

// ---------------------------------------------------------------------------
// buildPrintSheetHtml
// ---------------------------------------------------------------------------

function extractPrintScript(html: string): string {
  const match = /<script>([\s\S]*?)<\/script>/.exec(html);
  assert.ok(match, '打印文档应包含一个内联脚本');
  return match[1];
}

test('buildPrintSheetHtml 生成完整横向打印文档并逐页渲染图片', () => {
  const html = buildPrintSheetHtml({
    title: '年度 <总结> & "展望"',
    pages: [
      { name: '封面 <1>', dataUrl: 'data:image/png;base64,AAAA' },
      { name: '第二页 "引号"', dataUrl: 'data:image/jpeg;base64,BBBB' },
    ],
    aspectWidth: 1920,
    aspectHeight: 1080,
  });

  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.trimEnd().endsWith('</html>'));
  assert.ok(html.includes('<html lang="zh-CN">'));
  assert.ok(html.includes('<meta charset="utf-8">'));
  assert.ok(html.includes('<title>年度 &lt;总结&gt; &amp; &quot;展望&quot;</title>'));
  assert.ok(html.includes('@page { size: A4 landscape; margin: 0; }'));
  assert.equal((html.match(/class="print-sheet"/g) ?? []).length, 2);
  assert.ok(html.includes('aria-label="封面 &lt;1&gt;"'));
  assert.ok(html.includes('aria-label="第二页 &quot;引号&quot;"'));
  assert.ok(html.includes('src="data:image/png;base64,AAAA"'));
  assert.ok(html.includes('src="data:image/jpeg;base64,BBBB"'));
  assert.equal((html.match(/<img\b/g) ?? []).length, 2);
  assert.ok(html.includes('alt="封面 &lt;1&gt;"'));
  assert.ok(!html.includes('<总结>'));
  assert.ok(!html.includes('<1>'));
});

test('buildPrintSheetHtml 包含仅屏幕显示的工具栏与打印隐藏规则', () => {
  const html = buildPrintSheetHtml({
    title: '工具栏测试',
    pages: [{ name: '第一页', dataUrl: 'data:image/png;base64,AAAA' }],
    aspectWidth: 1920,
    aspectHeight: 1080,
  });

  assert.ok(html.includes('class="print-toolbar"'));
  assert.ok(html.includes('打印 / 另存为 PDF'));
  assert.ok(html.includes('onclick="window.print()"'));
  assert.ok(html.includes('@media print'));
  assert.ok(html.includes('.print-toolbar { display: none !important; }'));
  assert.ok(html.includes('class="print-button"'));
});

test('buildPrintSheetHtml 自动打印脚本只在加载完成后触发一次', () => {
  const html = buildPrintSheetHtml({
    title: '自动打印',
    pages: [{ name: '第一页', dataUrl: 'data:image/png;base64,AAAA' }],
    aspectWidth: 1920,
    aspectHeight: 1080,
  });
  const script = extractPrintScript(html);

  assert.equal((script.match(/window\.print\(\)/g) ?? []).length, 1);
  assert.ok(script.includes('var printed = false'));
  assert.ok(script.includes('if (printed) return'));
  assert.ok(script.includes('printed = true'));
  assert.ok(script.includes('image.complete'));
  assert.ok(script.includes("addEventListener('load'"));
  assert.ok(script.includes("addEventListener('error'"));
  assert.ok(script.includes("window.addEventListener('load', ready"));
  assert.equal((html.match(/<script\b/gi) ?? []).length, 1);
  assert.ok(!/<script\b[^>]*\bsrc\s*=/i.test(html));
});

test('buildPrintSheetHtml 根据画布宽高切换纵向与横向，非法比例回退横向', () => {
  const base = {
    title: '方向测试',
    pages: [{ name: '第一页', dataUrl: 'data:image/png;base64,AAAA' }],
  };
  assert.ok(buildPrintSheetHtml({ ...base, aspectWidth: 1080, aspectHeight: 1920 }).includes('size: A4 portrait'));
  assert.ok(buildPrintSheetHtml({ ...base, aspectWidth: 1920, aspectHeight: 1080 }).includes('size: A4 landscape'));
  assert.ok(buildPrintSheetHtml({ ...base, aspectWidth: 1080, aspectHeight: 1080 }).includes('size: A4 landscape'));
  assert.ok(buildPrintSheetHtml({ ...base, aspectWidth: 0, aspectHeight: 1080 }).includes('size: A4 landscape'));
  assert.ok(buildPrintSheetHtml({ ...base, aspectWidth: Number.NaN, aspectHeight: 1080 }).includes('size: A4 landscape'));
});

test('buildPrintSheetHtml 过滤非 data:image 地址并显示占位，转义恶意属性与名称', () => {
  const html = buildPrintSheetHtml({
    title: '过滤测试',
    pages: [
      { name: '脚本页', dataUrl: 'javascript:alert(1)' },
      { name: '文本页', dataUrl: 'data:text/html;base64,AAAA' },
      { name: '坏<script>页', dataUrl: 'data:image/png" onerror="alert(1)' },
      { name: '', dataUrl: 'data:image/svg+xml;base64,AAAA' },
    ],
    aspectWidth: 1600,
    aspectHeight: 900,
  });

  assert.ok(!html.includes('javascript:alert'));
  assert.ok(!html.includes('data:text/html'));
  assert.ok(!html.includes('onerror="'));
  assert.ok(html.includes('src="data:image/png&quot; onerror=&quot;alert(1)"'));
  assert.ok(html.includes('src="data:image/svg+xml;base64,AAAA"'));
  assert.ok(!html.includes('坏<script>'));
  assert.ok(html.includes('坏&lt;script&gt;页'));
  assert.equal((html.match(/class="print-placeholder"/g) ?? []).length, 2);
  assert.equal((html.match(/class="print-sheet"/g) ?? []).length, 4);
  assert.equal((html.match(/<img\b/g) ?? []).length, 2);
  assert.ok(html.includes('图片数据无效，无法打印该页'));
  assert.ok(html.includes('aria-label="第 4 页"'));
  assert.equal((html.match(/<script\b/gi) ?? []).length, 1);
});

test('buildPrintSheetHtml 标题中的注入字符被转义且不产生额外脚本标签', () => {
  const html = buildPrintSheetHtml({
    title: '标题</title><script>alert(1)</script>',
    pages: [{ name: '页面', dataUrl: 'data:image/png;base64,AAAA' }],
    aspectWidth: 1920,
    aspectHeight: 1080,
  });

  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('标题&lt;/title&gt;&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.equal((html.match(/<script\b/gi) ?? []).length, 1);
});

test('buildPrintSheetHtml 无页面时显示空状态且不输出打印页', () => {
  const html = buildPrintSheetHtml({ title: '空文档', pages: [], aspectWidth: 1920, aspectHeight: 1080 });
  assert.ok(html.includes('没有可打印的页面'));
  assert.ok(html.includes('class="print-empty"'));
  assert.equal((html.match(/class="print-sheet"/g) ?? []).length, 0);
  assert.equal((html.match(/<img\b/g) ?? []).length, 0);
});

test('buildPrintSheetHtml 不引用外部网络资源', () => {
  const html = buildPrintSheetHtml({
    title: '离线打印',
    pages: [{ name: '第一页', dataUrl: 'data:image/png;base64,AAAA' }],
    aspectWidth: 1920,
    aspectHeight: 1080,
  });
  assert.doesNotMatch(html, /https?:\/\//i);
  assert.doesNotMatch(html, /\b(?:href|src)\s*=\s*["']?https?:/i);
  assert.ok(!/<link\b/i.test(html));
});

// ---------------------------------------------------------------------------
// buildPngFileName
// ---------------------------------------------------------------------------

test('buildPngFileName 生成序号从 01 开始的双位数 PNG 文件名', () => {
  assert.equal(buildPngFileName('年度总结', 0, 3), '年度总结-01.png');
  assert.equal(buildPngFileName('年度总结', 1, 3), '年度总结-02.png');
  assert.equal(buildPngFileName('年度总结', 2, 3), '年度总结-03.png');
  assert.equal(buildPngFileName('年度总结', 0, 1), '年度总结-01.png');
});

test('buildPngFileName 清洗标题中的非法字符与空标题', () => {
  assert.equal(buildPngFileName('a/b\\c:d*e?f"g<h>i|j', 0, 2), 'a b c d e f g h i j-01.png');
  assert.equal(buildPngFileName('  报告...  ', 0, 2), '报告-01.png');
  assert.equal(buildPngFileName('', 0, 2), 'pixi-demo-01.png');
  assert.equal(buildPngFileName('   ', 0, 2), 'pixi-demo-01.png');
  assert.equal(buildPngFileName('演示<1>', 1, 2), '演示 1-02.png');
});

test('buildPngFileName 处理超过 99 页与异常索引', () => {
  assert.equal(buildPngFileName('演示', 99, 100), '演示-100.png');
  assert.equal(buildPngFileName('演示', 0, 120), '演示-001.png');
  assert.equal(buildPngFileName('演示', -5, 3), '演示-01.png');
  assert.equal(buildPngFileName('演示', Number.NaN, 3), '演示-01.png');
});

// ---------------------------------------------------------------------------
// formatBytes
// ---------------------------------------------------------------------------

test('formatBytes 按 B、KB、MB 格式化并保留一位小数', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(-10), '0 B');
  assert.equal(formatBytes(Number.NaN), '0 B');
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(1023), '1023 B');
  assert.equal(formatBytes(1024), '1.0 KB');
  assert.equal(formatBytes(1536), '1.5 KB');
  assert.equal(formatBytes(10 * 1024), '10.0 KB');
  assert.equal(formatBytes(1024 * 1024), '1.0 MB');
  assert.equal(formatBytes(1.5 * 1024 * 1024), '1.5 MB');
  assert.equal(formatBytes(2 * 1024 * 1024), '2.0 MB');
});
