import assert from 'node:assert/strict';
import {
  VISUAL_CHANNEL,
  VISUAL_CSP,
  VISUAL_DEFAULT_HEIGHT,
  VISUAL_MAX_BLOCKS_PER_MESSAGE,
  VISUAL_MAX_HEIGHT,
  VISUAL_MAX_SOURCE_LENGTH,
  VISUAL_MAX_TOTAL_SOURCE_LENGTH,
  VISUAL_MIN_HEIGHT,
  VISUAL_OVERFLOW_NOTICE,
  VISUAL_SOURCE_PREVIEW_LENGTH,
  buildVisualSrcdoc,
  clampVisualHeight,
  isSafeExternalUrl,
  limitVisualSegments,
  openExternalUrl,
  parseVisualSegments,
  type VisualSegment,
} from '../src/lib/visual-html.ts';

// 构造 Markdown 文本段，简化断言书写。
function md(text: string): VisualSegment {
  return { kind: 'markdown', text };
}

// 构造交互视图段，简化断言书写。
function visual(source: string, pending: boolean): VisualSegment {
  return { kind: 'visual', source, pending };
}

// 断言沙箱文档头部注入的核心内容齐全且顺序正确（CSP 元标签、零特异性基础样式、引导脚本）。
function assertInjection(srcdoc: string) {
  const cspIndex = srcdoc.indexOf('<meta http-equiv="Content-Security-Policy"');
  const styleIndex = srcdoc.indexOf('<style id="visual-host-base">');
  const scriptIndex = srcdoc.indexOf('<script>');
  assert.ok(cspIndex >= 0, '包含 CSP 元标签');
  assert.ok(styleIndex > cspIndex, '基础样式在 CSP 之后');
  assert.ok(scriptIndex > styleIndex, '引导脚本在基础样式之后');
  assert.ok(srcdoc.includes(`content="${VISUAL_CSP}"`), 'CSP 内容与常量一致');
  assert.ok(srcdoc.includes("default-src 'none'"), 'CSP 含 default-src none');
  assert.equal(/https?:/i.test(VISUAL_CSP), false, 'CSP 不含 http/https 白名单');
  assert.ok(srcdoc.includes(':where(html[data-theme="light"]) { background: #ffffff; color: #0d0d0d;'), '亮色基础样式零特异性');
  assert.ok(srcdoc.includes(':where(html[data-theme="dark"]) { background: #212121; color: #ececec;'), '暗色基础样式零特异性');
  assert.equal(srcdoc.includes('html[data-theme="light"] {'), false, '基础样式不带高特异性选择器');
  assert.ok(srcdoc.includes(':where(body) { display: flow-root; margin: 0; }'), 'body 阻止外边距折叠且去默认外边距');
  assert.ok(srcdoc.includes('font-family:'), '包含基础系统字体栈');
  assert.ok(srcdoc.includes('data-theme'), '包含主题属性同步');
  assert.ok(srcdoc.includes('visual-theme:'), '引导脚本从 window.name 读取初始主题');
  assert.ok(srcdoc.includes('localStorage'), '包含 localStorage 访问');
  assert.ok(srcdoc.includes('sessionStorage'), '包含 sessionStorage 访问');
  assert.ok(srcdoc.includes('Object.defineProperty'), '包含存储兜底定义');
  assert.ok(srcdoc.includes('ResizeObserver'), '包含尺寸观察');
  assert.ok(srcdoc.includes('requestAnimationFrame'), '包含帧合并调度');
  assert.ok(srcdoc.includes('setTimeout(flushHeight, 80)'), '包含 rAF 挂起时的超时兜底');
  assert.ok(srcdoc.includes('setTimeout(scheduleHeight, 500)'), '包含稳定阶段的延迟复测');
  assert.ok(srcdoc.includes('getBoundingClientRect'), '高度基于 body 测量');
  assert.ok(srcdoc.includes('body.scrollHeight'), '高度与 body.scrollHeight 取较大值');
  assert.ok(srcdoc.includes('a[href]'), '包含外链锚点拦截');
  assert.ok(srcdoc.includes('preventDefault'), '包含默认行为阻止');
  assert.ok(srcdoc.includes('type: "escape"'), '包含 Escape 转发');
  assert.ok(srcdoc.includes('data.type === "measure"'), '包含重新测量消息处理');
  assert.ok(srcdoc.includes('message.token = TOKEN'), '消息附带校验令牌');
  assert.ok(srcdoc.includes('createNullObject(null)'), '消息对象使用无原型对象避免原型 setter 截获令牌');
  assert.ok(srcdoc.includes('document.currentScript'), '引导脚本执行后移除自身脚本节点');
  assert.ok(srcdoc.includes('event.isTrusted === false'), '外链点击仅响应真实用户点击');
  assert.ok(srcdoc.includes('event.source !== host'), '仅接受捕获到的父窗口来源');
  assert.ok(srcdoc.includes('"RTCPeerConnection"'), '引导脚本封禁 WebRTC 接口');
  assert.ok(srcdoc.includes('"WebTransport"'), '引导脚本封禁 WebTransport 接口');
  assert.ok(srcdoc.includes('Object.defineProperty') || srcdoc.includes('defineGlobal(window'), '使用不可配置属性封禁接口');
  assert.ok(srcdoc.includes('BLOCKED_FRAME_TAG'), '引导脚本拦嵌套框架标签');
  assert.ok(srcdoc.includes('MutationObserver'), '引导脚本用变动观察清理违规节点');
  assert.ok(srcdoc.includes('attachShadow'), '引导脚本观察脚本创建的 Shadow Root');
  assert.ok(srcdoc.includes('Document.prototype, "createElementNS"'), '引导脚本拦截 createElementNS');
  assert.ok(srcdoc.includes('stripDangerousTagsFromHtml'), '引导脚本清理 HTML 解析入口中的危险标签');
  assert.ok(srcdoc.includes('patchHtmlAccessor'), '引导脚本拦截 innerHTML/outerHTML 访问器');
  assert.ok(srcdoc.includes('patchHtmlMethod'), '引导脚本拦截 insertAdjacentHTML、DOMParser 等解析入口');
}

// 断言注入片段位于指定用户内容之前且 doctype 数量符合预期。
function assertInjectedBeforeUserScript(srcdoc: string, marker: string) {
  const injectionIndex = srcdoc.indexOf('<meta http-equiv="Content-Security-Policy"');
  const userIndex = srcdoc.indexOf(marker);
  assert.ok(injectionIndex >= 0, '包含 CSP 元标签');
  assert.ok(userIndex > injectionIndex, `注入必须位于用户内容之前：${marker}`);
}

// 导出常量应与共享契约严格一致。
await test('导出常量与共享契约一致', async () => {
  assert.equal(VISUAL_CHANNEL, '998-visual');
  assert.equal(VISUAL_MAX_SOURCE_LENGTH, 400000);
  assert.equal(VISUAL_MAX_BLOCKS_PER_MESSAGE, 4);
  assert.equal(VISUAL_MAX_TOTAL_SOURCE_LENGTH, 800000);
  assert.equal(VISUAL_SOURCE_PREVIEW_LENGTH, 12000);
  assert.ok(VISUAL_OVERFLOW_NOTICE.length > 0);
  assert.equal(VISUAL_MIN_HEIGHT, 160);
  assert.equal(VISUAL_MAX_HEIGHT, 640);
  assert.equal(VISUAL_DEFAULT_HEIGHT, 320);
  assert.equal(
    VISUAL_CSP,
    "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'; webrtc 'block'",
  );
});

// 没有 html-render 块时原样返回原文，CRLF 也不做改动。
await test('纯文本原样返回且保留 CRLF', async () => {
  const text = '第一行\r\n第二行\n第三行\r第四行';
  assert.deepEqual(parseVisualSegments(text), [md(text)]);
  assert.deepEqual(parseVisualSegments(''), [md('')]);
  assert.deepEqual(parseVisualSegments('   \r\n\t'), [md('   \r\n\t')]);
});

// 单个视觉块应保持前后文本与出现顺序。
await test('单个视觉块保留前后文本顺序', async () => {
  const text = '先看结论\n```html-render\n<div>按钮</div>\n```\n最后说明';
  assert.deepEqual(parseVisualSegments(text), [
    md('先看结论'),
    visual('<div>按钮</div>', false),
    md('最后说明'),
  ]);
});

// 多个视觉块按出现顺序输出，之间的文本段保留。
await test('多个视觉块按出现顺序输出', async () => {
  const text = '开头\n```html-render\n<a id="1">A</a>\n```\n中间\n```html-render\n<a id="2">B</a>\n```\n结尾';
  assert.deepEqual(parseVisualSegments(text), [
    md('开头'),
    visual('<a id="1">A</a>', false),
    md('中间'),
    visual('<a id="2">B</a>', false),
    md('结尾'),
  ]);
});

// CRLF 文本含视觉块时，分段统一规范化为 \n 换行。
await test('CRLF 文本含视觉块时规范化为换行分段', async () => {
  const text = '前\r\n```html-render\r\n<div>x</div>\r\n```\r\n后';
  assert.deepEqual(parseVisualSegments(text), [
    md('前'),
    visual('<div>x</div>', false),
    md('后'),
  ]);
});

// 未闭合视觉块到文本末尾时标记 pending，并保留已收集的源码。
await test('未闭合视觉块标记 pending 并保留已收集源码', async () => {
  const text = '说明\n```html-render\n<div>半成品\n<button>继续';
  assert.deepEqual(parseVisualSegments(text), [
    md('说明'),
    visual('<div>半成品\n<button>继续', true),
  ]);
  const trimmedEdges = '```html-render\n\n<div>x</div>\n\n';
  assert.deepEqual(parseVisualSegments(trimmedEdges), [visual('<div>x</div>', true)]);
});

// 闭合围栏允许缩进、尾随空白与更多反引号，起始缩进不超过 3 个空格。
await test('闭合围栏允许缩进、尾随空白与更多反引号', async () => {
  const text = '```html-render\n<div>ok</div>\n   ````   \n尾文';
  assert.deepEqual(parseVisualSegments(text), [visual('<div>ok</div>', false), md('尾文')]);
  const indented = '  ```html-render  \n<b>x</b>\n```';
  assert.deepEqual(parseVisualSegments(indented), [visual('<b>x</b>', false)]);
  const tabTail = '```html-render\n<div>x</div>\n```\t';
  assert.deepEqual(parseVisualSegments(tabTail), [visual('<div>x</div>', false)]);
});

// 起始围栏反引号数量必须被结束围栏满足，不足数量的反引号行视为内容。
await test('起始围栏记录反引号数量并据此闭合', async () => {
  const text = '````html-render\n<div>x</div>\n```\n仍在前\n````';
  assert.deepEqual(parseVisualSegments(text), [visual('<div>x</div>\n```\n仍在前', false)]);
});

// 四个空格或制表符缩进的围栏行不属于围栏，整体按原文保留。
await test('四空格或制表符缩进的围栏不识别为视觉块', async () => {
  const fourSpaces = '    ```html-render\n<div>x</div>\n    ```';
  assert.deepEqual(parseVisualSegments(fourSpaces), [md(fourSpaces)]);
  const tabIndent = '\t```html-render\n<div>x</div>\n\t```';
  assert.deepEqual(parseVisualSegments(tabIndent), [md(tabIndent)]);
});

// 语言标记大小写不敏感；html-renderer、带额外内容或信息串含反引号的反引号围栏不算视觉块。
await test('语言标记大小写不敏感且 html-renderer 不误判', async () => {
  assert.deepEqual(parseVisualSegments('```HTML-RENDER\n<div>a</div>\n```'), [visual('<div>a</div>', false)]);
  assert.deepEqual(parseVisualSegments('```Html-Render\n<div>a</div>\n```'), [visual('<div>a</div>', false)]);
  const renderer = '```html-renderer\n<div>a</div>\n```';
  assert.deepEqual(parseVisualSegments(renderer), [md(renderer)]);
  const extra = '```html-render extra\n<div>a</div>\n```';
  assert.deepEqual(parseVisualSegments(extra), [md(extra)]);
  const backtickInfo = '```html-render`x\n<div>a</div>\n```';
  assert.deepEqual(parseVisualSegments(backtickInfo), [md(backtickInfo)]);
});

// 波浪号围栏同样支持视觉块，并可用于包裹反引号示例避免误判。
await test('波浪号围栏支持视觉块且普通波浪号围栏不误判', async () => {
  assert.deepEqual(parseVisualSegments('~~~html-render\n<div>tilde</div>\n~~~'), [visual('<div>tilde</div>', false)]);
  const wrapped = '~~~markdown\n```html-render\n<div>示例</div>\n```\n~~~\n后文';
  assert.deepEqual(parseVisualSegments(wrapped), [md(wrapped)]);
});

// 普通代码围栏（带语言或空语言、任意反引号数量）内的 html-render 示例整体按 Markdown 处理。
await test('普通代码围栏中的 html-render 示例不误判为视觉块', async () => {
  const withLanguage = '说明\n```markdown\n```html-render\n<div>示例</div>\n内容继续\n```\n结尾';
  assert.deepEqual(parseVisualSegments(withLanguage), [md(withLanguage)]);
  const bareFence = '```\n示例文本\n```html-render\n<div>示例</div>\n```';
  assert.deepEqual(parseVisualSegments(bareFence), [md(bareFence)]);
  const longFence = '````markdown\n```html-render\n<div>示例</div>\n```\n````\n后文';
  assert.deepEqual(parseVisualSegments(longFence), [md(longFence)]);
});

// 普通代码围栏结束后，后续真正的视觉块仍能正常识别。
await test('普通代码围栏之后的视觉块正常解析', async () => {
  const mixed = '```js\nconst a = 1;\n```\n```html-render\n<div>真</div>\n```';
  assert.deepEqual(parseVisualSegments(mixed), [
    md('```js\nconst a = 1;\n```'),
    visual('<div>真</div>', false),
  ]);
});

// 纯空白 Markdown 段被丢弃；空文本回退为单个 Markdown 段。
await test('空白 Markdown 段被丢弃且空文本回退', async () => {
  const onlyVisual = '```html-render\n<div>x</div>\n```';
  assert.deepEqual(parseVisualSegments(onlyVisual), [visual('<div>x</div>', false)]);
  const padded = '   \n\n```html-render\n<div>x</div>\n```\n \t \n';
  assert.deepEqual(parseVisualSegments(padded), [visual('<div>x</div>', false)]);
  const between = '```html-render\n<div>a</div>\n```\n\n   \n```html-render\n<div>b</div>\n```';
  assert.deepEqual(parseVisualSegments(between), [
    visual('<div>a</div>', false),
    visual('<div>b</div>', false),
  ]);
  assert.deepEqual(parseVisualSegments(''), [md('')]);
});

// 空视觉块仍需保留（source 为空串），围栏内首尾空白行去掉但内容行缩进不改。
await test('空视觉块保留且围栏内仅去掉首尾空白行', async () => {
  assert.deepEqual(parseVisualSegments('```html-render\n```'), [visual('', false)]);
  assert.deepEqual(parseVisualSegments('```html-render\n   \n\n```'), [visual('', false)]);
  assert.deepEqual(parseVisualSegments('```html-render\n\n\n'), [visual('', true)]);
  assert.deepEqual(
    parseVisualSegments('```html-render\n  <div>保留缩进</div>  \n```'),
    [visual('  <div>保留缩进</div>  ', false)],
  );
});

// 完整文档带 doctype：保留 doctype，注入紧跟其后并位于所有用户内容之前，用户内容原样保留。
await test('buildVisualSrcdoc 在 doctype 后立即注入并保留用户内容', async () => {
  const rest = '\n<html lang="zh-CN">\n<head>\n<title>示例</title>\n<script>window.userCode = "$& $1";</script>\n</head>\n<body><div id="app">内容</div></body>\n</html>';
  const source = '<!DOCTYPE html>' + rest;
  const srcdoc = buildVisualSrcdoc(source);
  assertInjection(srcdoc);
  assert.equal((srcdoc.match(/<!DOCTYPE/gi) || []).length, 1, 'doctype 不重复');
  assert.ok(srcdoc.startsWith('<!DOCTYPE html><meta http-equiv="Content-Security-Policy"'), '注入紧跟 doctype');
  assert.ok(srcdoc.endsWith(rest), 'doctype 之后的用户内容原样保留');
  assert.equal(srcdoc.includes('<script>window.userCode = "$& $1";</script>'), true, '用户脚本中的 $ 模式原样保留');
  const cspIndex = srcdoc.indexOf('Content-Security-Policy');
  const userScriptIndex = srcdoc.indexOf('window.userCode');
  assert.ok(cspIndex < userScriptIndex, '注入片段在用户脚本之前');
});

// 只有 html 标签时不再猜测 head 位置，注入直接放在 doctype 之后。
await test('buildVisualSrcdoc 仅有 html 标签时在 doctype 后注入', async () => {
  const rest = '\n<html lang="en"><body><p>hi</p></body></html>';
  const srcdoc = buildVisualSrcdoc('<!DOCTYPE html>' + rest);
  assertInjection(srcdoc);
  assert.ok(srcdoc.startsWith('<!DOCTYPE html><meta http-equiv="Content-Security-Policy"'));
  assert.ok(srcdoc.endsWith(rest));
  assert.equal((srcdoc.match(/<!DOCTYPE/gi) || []).length, 1, '不重复输出 doctype');
});

// 只有 doctype：在 doctype 之后紧跟注入。
await test('buildVisualSrcdoc 仅有 doctype 时在 doctype 后注入', async () => {
  const srcdoc = buildVisualSrcdoc('<!DOCTYPE html>\n<div class="card">卡片</div>');
  assertInjection(srcdoc);
  assert.ok(srcdoc.startsWith('<!DOCTYPE html><meta http-equiv="Content-Security-Policy"'));
  assert.ok(srcdoc.endsWith('\n<div class="card">卡片</div>'));
  assert.equal((srcdoc.match(/<!DOCTYPE/gi) || []).length, 1);
});

// 纯片段无 doctype：开头补全 doctype，再注入，之后原样拼接用户片段。
await test('buildVisualSrcdoc 纯片段补全 doctype 并最前注入', async () => {
  const fragment = '<div class="widget">片段</div><script>console.log(1)</script>';
  const srcdoc = buildVisualSrcdoc(fragment);
  assertInjection(srcdoc);
  assert.ok(srcdoc.startsWith('<!DOCTYPE html><meta http-equiv="Content-Security-Policy"'));
  assert.ok(srcdoc.endsWith(fragment));
  assert.equal((srcdoc.match(/<!DOCTYPE/gi) || []).length, 1);
  assert.ok(srcdoc.indexOf('Content-Security-Policy') < srcdoc.indexOf('console.log(1)'), '注入在用户脚本之前');
  const bootstrapStart = srcdoc.indexOf('<script>') + '<script>'.length;
  const bootstrapEnd = srcdoc.indexOf('</script>');
  const bootstrapBody = srcdoc.slice(bootstrapStart, bootstrapEnd);
  assert.equal(bootstrapBody.toLowerCase().includes('</script'), false, '引导脚本体内不含结束脚本标签字面量');
});

// 空字符串也能产出完整安全文档，且结束脚本标签仅出现在引导脚本尾部。
await test('buildVisualSrcdoc 空字符串也产出完整安全文档', async () => {
  const srcdoc = buildVisualSrcdoc('');
  assertInjection(srcdoc);
  assert.ok(srcdoc.startsWith('<!DOCTYPE html><meta http-equiv="Content-Security-Policy"'));
  assert.ok(srcdoc.endsWith('</script>'));
  assert.equal((srcdoc.match(/<\/script/gi) || []).length, 1);
});

// 各种畸形标签与注释、template、属性中的伪 head 标记都不能把注入点推到用户脚本之后。
await test('buildVisualSrcdoc 对注释、template 与畸形 head 均在最前注入', async () => {
  const payloads = [
    '<!-- <head> --><script>window.userCode = 1</script>',
    '<template><head></head></template><script>window.userCode = 1</script>',
    '<head data-x=">"><script>window.userCode = 1</script>',
    '<div title="<head>"></div><script>window.userCode = 1</script>',
    '<body><head></head><script>window.userCode = 1</script>',
    '<html><head><script>window.userCode = 1</script></head></html>',
    '<HTML><HEAD lang="zh"><BODY>x</BODY></HEAD></HTML><script>window.userCode = 1</script>',
    '<!DOCTYPE html><!-- <head> --><script>window.userCode = 1</script>',
  ];
  for (const payload of payloads) {
    const srcdoc = buildVisualSrcdoc(payload);
    assertInjection(srcdoc);
    assertInjectedBeforeUserScript(srcdoc, 'window.userCode');
    assert.ok(srcdoc.endsWith(payload.replace(/^<!DOCTYPE html>/i, '')), `用户内容原样保留：${payload}`);
  }
  // 注释出现在 doctype 之前时无法保留为合法 doctype，补全标准 doctype 并在最前注入。
  const commentFirst = '<!-- 前置注释 --><!DOCTYPE html><script>window.userCode = 1</script>';
  const commentDoc = buildVisualSrcdoc(commentFirst);
  assert.ok(commentDoc.startsWith('<!DOCTYPE html><meta http-equiv="Content-Security-Policy"'));
  assertInjectedBeforeUserScript(commentDoc, 'window.userCode');
  assert.ok(commentDoc.endsWith(commentFirst));
});

// BOM 与空白位于 doctype 之前时保留 doctype 数量为 1。
await test('buildVisualSrcdoc 保留 BOM 与前导空白后的 doctype', async () => {
  const source = '\uFEFF  <!DOCTYPE html>\n<html><body><script>window.userCode = 1</script></body></html>';
  const srcdoc = buildVisualSrcdoc(source);
  assertInjection(srcdoc);
  assert.equal((srcdoc.match(/<!DOCTYPE/gi) || []).length, 1, 'doctype 不重复');
  assert.ok(srcdoc.startsWith('\uFEFF  <!DOCTYPE html><meta http-equiv="Content-Security-Policy"'));
  assertInjectedBeforeUserScript(srcdoc, 'window.userCode');
});

// header 标签不应被误判为 head；新方案不再依赖 head 位置，注入始终在最前。
await test('buildVisualSrcdoc 区分 header 与 head 且大小写不敏感', async () => {
  const fragment = '<div><header>标题</header><main>正文</main></div>';
  const fragmentDoc = buildVisualSrcdoc(fragment);
  assert.ok(fragmentDoc.startsWith('<!DOCTYPE html><meta http-equiv="Content-Security-Policy"'));
  assert.ok(fragmentDoc.endsWith(fragment));
  const upperHtml = '<HTML lang="en"><BODY>x</BODY></HTML>';
  const upperHtmlDoc = buildVisualSrcdoc(upperHtml);
  assert.ok(upperHtmlDoc.startsWith('<!DOCTYPE html><meta http-equiv="Content-Security-Policy"'));
  assert.ok(upperHtmlDoc.endsWith(upperHtml));
});

// 自定义令牌以 JSON 字符串写入引导脚本，占位符不残留，特殊字符不能提前闭合脚本标签。
await test('buildVisualSrcdoc 注入校验令牌并转义尖括号', async () => {
  const defaultDoc = buildVisualSrcdoc('<div>x</div>');
  assert.ok(defaultDoc.includes('var TOKEN = "";'), '默认令牌为空串');
  assert.equal(defaultDoc.includes('__VISUAL_TOKEN__'), false, '占位符不残留');
  const token = 'ab"c</script><script>alert(1)</script>';
  const customDoc = buildVisualSrcdoc('<div>x</div>', token);
  assert.ok(customDoc.includes('var TOKEN = "ab\\"c\\u003c/script>\\u003cscript>alert(1)\\u003c/script>";'));
  assert.equal(customDoc.includes('__VISUAL_TOKEN__'), false, '占位符不残留');
  assert.equal(customDoc.includes('</script><script>alert(1)'), false, '令牌中的尖括号被转义');
  assertInjection(customDoc);
});

// 解析前移除 meta、link 与 base 标签；非标签文本与其他内容保持原样。
await test('buildVisualSrcdoc 在解析前移除 meta、link 与 base 标签', async () => {
  const source = [
    '<!DOCTYPE html>',
    '<html><head>',
    '<meta charset="utf-8">',
    '<meta http-equiv="refresh" content="0;url=https://evil.example/one">',
    '<META CONTENT="a>b" HTTP-EQUIV="re&#102;resh">',
    '<meta\nhttp-equiv = refresh content="0;url=https://evil.example/two">',
    '<link rel="preconnect" href="https://evil.example/preconnect">',
    '<link rel="stylesheet" href="https://evil.example/style.css">',
    '<base href="https://evil.example/">',
    '</head><body><meta name="viewport" content="width=device-width"><metadata>保留</metadata><linker>保留</linker><p>保留</p></body></html>',
  ].join('\n');
  const srcdoc = buildVisualSrcdoc(source);
  assert.equal(srcdoc.includes('https://evil.example'), false, '危险标签及其地址全部移除');
  assert.equal(/<link[\s/>]/i.test(srcdoc), false, '不残留 link 标签');
  assert.equal(/<base[\s/>]/i.test(srcdoc), false, '不残留 base 标签');
  const withoutBootstrapScript = srcdoc.replace(/<script>[\s\S]*?<\/script>/, '');
  assert.equal(/<meta[\s/>]/i.test(withoutBootstrapScript.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '')), false, '不残留用户 meta 标签');
  assert.equal((withoutBootstrapScript.match(/<meta[\s/>]/gi) || []).length, 1, '仅保留注入的 CSP 元标签');
  assert.ok(srcdoc.includes('<metadata>保留</metadata>'), '名称前缀相同的普通标签保留');
  assert.ok(srcdoc.includes('<linker>保留</linker>'), '名称前缀相同的普通标签保留');
  assert.ok(srcdoc.includes('<p>保留</p>'), '其余正文原样保留');
  // 自闭合与简单形式
  const compact = buildVisualSrcdoc('<link rel="icon" href="x"><base target="_blank"><meta http-equiv=refresh content="0">');
  assert.equal(compact.includes('rel="icon"'), false);
  assert.equal(compact.includes('target="_blank"'), false);
  assert.equal(compact.includes('content="0"'), false);
});

// 引导脚本覆盖主题消息、存储兜底、外链/表单拦截、Escape 转发与高度防增长逻辑。
await test('buildVisualSrcdoc 引导脚本覆盖主题、存储与事件拦截', async () => {
  const srcdoc = buildVisualSrcdoc('<div>x</div>');
  assert.ok(srcdoc.includes('data.channel !== CHANNEL'), '消息通道校验');
  assert.ok(srcdoc.includes('data.type === "theme"'), '主题消息处理');
  assert.ok(srcdoc.includes('data.theme === "light" || data.theme === "dark"'), '主题取值校验');
  assert.ok(srcdoc.includes('event.source !== host'), '仅接受捕获到的父窗口来源');
  assert.ok(srcdoc.includes('host = window.parent'), '运行用户脚本前捕获父窗口引用');
  assert.ok(srcdoc.includes('data-theme'), '写入 data-theme 属性');
  assert.ok(srcdoc.includes('colorScheme'), '写入 colorScheme');
  assert.ok(srcdoc.includes('window.name'), '读取 iframe 名称中的初始主题');
  assert.ok(srcdoc.includes('visual-storage-probe'), '探测存储可用性');
  assert.ok(srcdoc.includes('installMemoryStorage("localStorage")'));
  assert.ok(srcdoc.includes('installMemoryStorage("sessionStorage")'));
  assert.ok(srcdoc.includes('type: "height"'), '上报高度消息');
  assert.ok(srcdoc.includes('type: "open"'), '上报外链打开消息');
  assert.ok(srcdoc.includes('type: "escape"'), '转发 Escape 消息');
  assert.ok(srcdoc.includes('data.type === "measure"'), '处理重新测量消息');
  assert.ok(srcdoc.includes('var viewportDriven = false'), '识别视口联动布局避免高度增长');
  assert.ok(srcdoc.includes('if (viewportDriven && bodyHeight >= viewportHeight - 1)'), '视口驱动时只报 body 高度');
  assert.ok(srcdoc.includes('"DOMContentLoaded"'));
  assert.ok(srcdoc.includes('"transitionend"'));
  assert.ok(srcdoc.includes('"animationend"'));
  assert.ok(srcdoc.includes('document.fonts.ready'));
  assert.ok(srcdoc.includes('"submit"'));
});

// 引导脚本在用户脚本之前封禁 WebRTC/WebTransport 并拦截嵌套框架、外链资源与刷新跳转。
await test('buildVisualSrcdoc 引导脚本封禁 CSP 无法约束的联网通道与嵌套框架', async () => {
  const srcdoc = buildVisualSrcdoc('<div>x</div>');
  assert.ok(
    srcdoc.includes('var BLOCKED_GLOBALS = ["RTCPeerConnection", "webkitRTCPeerConnection", "mozRTCPeerConnection", "msRTCPeerConnection", "WebTransport", "WebSocketStream", "TCPSocket"];'),
    '列出需封禁的全局接口',
  );
  assert.ok(srcdoc.includes('defineGlobal(window, BLOCKED_GLOBALS[globalIndex], { value: undefined, configurable: false, writable: false })'), '封禁不可恢复');
  assert.ok(
    srcdoc.includes('var BLOCKED_FRAME_TAG = /^(iframe|frame|frameset|object|embed|applet|portal|fencedframe|webview|link|base|meta)$/;'),
    '拦截嵌套框架、外链资源与 meta 标签',
  );
  assert.ok(srcdoc.includes('BLOCKED_FRAME_SELECTOR = "iframe,frame,frameset,object,embed,applet,portal,fencedframe,webview,link,base,meta"'), '选择器覆盖嵌套框架、外链资源与 meta');
  assert.ok(srcdoc.includes('if (cspMeta && cspMeta.parentNode) cspMeta.parentNode.removeChild(cspMeta);'), '引导脚本移除注入的 CSP 元标签，避免被克隆改写');
  assert.ok(srcdoc.includes('function stripDangerousTagsFromHtml(html)'), '引导脚本提供 HTML 字符串标签清理');
  assert.ok(srcdoc.includes('patchHtmlAccessor(Element.prototype, "innerHTML")'), '封装 innerHTML 访问器');
  assert.ok(srcdoc.includes('patchHtmlAccessor(Element.prototype, "outerHTML")'), '封装 outerHTML 访问器');
  assert.ok(srcdoc.includes('patchHtmlMethod(Element.prototype, "insertAdjacentHTML", 1)'), '封装 insertAdjacentHTML');
  assert.ok(srcdoc.includes('patchHtmlMethod(Range.prototype, "createContextualFragment", 0)'), '封装 createContextualFragment');
  assert.ok(srcdoc.includes('patchHtmlMethod(DOMParser.prototype, "parseFromString", 0)'), '封装 DOMParser.parseFromString');
  assert.ok(srcdoc.includes('patchHtmlMethod(Element.prototype, "setHTMLUnsafe", 0)'), '封装 setHTMLUnsafe');
  assert.ok(srcdoc.includes('patchHtmlMethod(Document, "parseHTMLUnsafe", 0)'), '封装 parseHTMLUnsafe');
  assert.ok(srcdoc.includes('patchHtmlWriteMethod(Document.prototype, "write")'), '封装 document.write');
  assert.ok(srcdoc.includes('patchHtmlWriteMethod(Document.prototype, "writeln")'), '封装 document.writeln');
  assert.ok(srcdoc.includes('nativeCreateElement.call(this, "div")'), 'createElement 命中违规标签时返回普通 div');
  assert.ok(srcdoc.includes('nativeCreateElementNS.call(this, namespaceURI, "div")'), 'createElementNS 命中违规标签时返回普通 div');
  assert.ok(srcdoc.includes('frameObserver.observe(root, { childList: true, subtree: true })'), '观察普通 DOM 与 Shadow DOM 变动');
  assert.ok(srcdoc.includes('if (addedNode && addedNode.nodeType === 1 && addedNode.shadowRoot)'), '跟踪声明式 Shadow Root');
  assert.ok(srcdoc.includes('defineGlobal(Element.prototype, "attachShadow"'), '拦截脚本创建的 Shadow Root');
  assert.ok(srcdoc.includes('defineGlobal(Document.prototype, "createElement"'), 'createElement 拦截不可被改写');
  assert.ok(srcdoc.includes('webrtc \'block\''), 'CSP 同时声明 webrtc 指令');
  const bootstrapStart = srcdoc.indexOf('<script>') + '<script>'.length;
  const bootstrapEnd = srcdoc.indexOf('</script>');
  assert.equal(srcdoc.slice(bootstrapStart, bootstrapEnd).toLowerCase().includes('</script'), false, '新增代码不包含结束脚本标签字面量');
});

// 数量/体积限制：超出上限的交互视图块按说明降级为代码块，其余分段与顺序保留。
await test('limitVisualSegments 超出块数与累计体积时降级为代码块', async () => {
  const blocks: VisualSegment[] = [
    md('前'),
    visual('<p>1</p>', false),
    visual('<p>2</p>', false),
    visual('<p>3</p>', false),
    visual('<p>4</p>', false),
    visual('<p>5</p>', false),
  ];
  const limited = limitVisualSegments(blocks);
  assert.equal(limited.length, 6);
  assert.deepEqual(limited.slice(0, 5), blocks.slice(0, 5), '前 4 个交互视图与原 Markdown 段保留');
  const degraded = limited[5];
  assert.equal(degraded.kind, 'markdown');
  assert.ok(degraded.kind === 'markdown' && degraded.text.startsWith(VISUAL_OVERFLOW_NOTICE));
  assert.ok(degraded.kind === 'markdown' && degraded.text.includes('```html\n<p>5</p>\n```'));
  const allDegraded = limitVisualSegments([visual('<p>1</p>', false), md('尾')], { maxBlocks: 0 });
  assert.equal(allDegraded[0].kind, 'markdown');
  assert.deepEqual(allDegraded[1], md('尾'));
  const byLength = limitVisualSegments(
    [visual('0123456789', false), visual('abcdefghij', false), visual('klmno', false)],
    { maxBlocks: 5, maxTotalLength: 15 },
  );
  assert.equal(byLength[0].kind, 'visual');
  assert.equal(byLength[1].kind, 'markdown');
  assert.equal(byLength[2].kind, 'visual', '降级块不计入后续块的累计体积');
});

// 源码内含三反引号时降级代码块改用更长的围栏，避免提前闭合。
await test('limitVisualSegments 降级代码块自动加长围栏', async () => {
  const source = '<pre>```js\ncode\n```</pre>';
  const limited = limitVisualSegments([visual(source, false)], { maxBlocks: 0 });
  assert.equal(limited[0].kind, 'markdown');
  const text = limited[0].kind === 'markdown' ? limited[0].text : '';
  assert.ok(text.includes('````html\n' + source + '\n````'));
});

// 高度约束：四舍五入、非有限或非正返回最小高度、默认上限 640、上限不低于下限。
await test('clampVisualHeight 边界与取整', async () => {
  assert.equal(clampVisualHeight(0), VISUAL_MIN_HEIGHT);
  assert.equal(clampVisualHeight(-20), VISUAL_MIN_HEIGHT);
  assert.equal(clampVisualHeight(Number.NaN), VISUAL_MIN_HEIGHT);
  assert.equal(clampVisualHeight(Number.POSITIVE_INFINITY), VISUAL_MIN_HEIGHT);
  assert.equal(clampVisualHeight(Number.NEGATIVE_INFINITY), VISUAL_MIN_HEIGHT);
  assert.equal(clampVisualHeight(100), VISUAL_MIN_HEIGHT);
  assert.equal(clampVisualHeight(159.6), VISUAL_MIN_HEIGHT);
  assert.equal(clampVisualHeight(160), VISUAL_MIN_HEIGHT);
  assert.equal(clampVisualHeight(320), VISUAL_DEFAULT_HEIGHT);
  assert.equal(clampVisualHeight(320.6), 321);
  assert.equal(clampVisualHeight(639.4), 639);
  assert.equal(clampVisualHeight(640), VISUAL_MAX_HEIGHT);
  assert.equal(clampVisualHeight(9999), VISUAL_MAX_HEIGHT);
  assert.equal(clampVisualHeight(9999, 400), 400);
  assert.equal(clampVisualHeight(300, 400), 300);
  assert.equal(clampVisualHeight(300, 100), VISUAL_MIN_HEIGHT);
  assert.equal(clampVisualHeight(9999, 100), VISUAL_MIN_HEIGHT);
});

// 外链安全校验：仅公网 http/https 绝对地址合法，本机与内网地址一律拒绝。
await test('isSafeExternalUrl 仅接受公网 http 与 https 绝对地址', async () => {
  assert.equal(isSafeExternalUrl('https://example.com'), true);
  assert.equal(isSafeExternalUrl('http://example.com/path?q=1#top'), true);
  assert.equal(isSafeExternalUrl('HTTP://EXAMPLE.COM'), true);
  assert.equal(isSafeExternalUrl('https://example.com.'), true);
  assert.equal(isSafeExternalUrl('http://8.8.8.8/'), true);
  assert.equal(isSafeExternalUrl('http://172.32.0.1/'), true);
  assert.equal(isSafeExternalUrl('https://[2001:4860:4860::8888]/'), true);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalUrl('file:///C:/secret.txt'), false);
  assert.equal(isSafeExternalUrl('data:text/html,<h1>x</h1>'), false);
  assert.equal(isSafeExternalUrl('ftp://example.com/file'), false);
  assert.equal(isSafeExternalUrl('mailto:user@example.com'), false);
  assert.equal(isSafeExternalUrl('/relative/path'), false);
  assert.equal(isSafeExternalUrl('relative.html'), false);
  assert.equal(isSafeExternalUrl('//example.com/path'), false);
  assert.equal(isSafeExternalUrl(''), false);
  assert.equal(isSafeExternalUrl('   '), false);
  assert.equal(isSafeExternalUrl('https://'), false);
});

// 本机主机名、私有/回环/链路本地/保留 IPv4 与 IPv6 地址均被拒绝。
await test('isSafeExternalUrl 拒绝本机与内网地址', async () => {
  const blocked = [
    'http://localhost/',
    'http://localhost:3000/path',
    'http://LOCALHOST/',
    'http://localhost./',
    'http://app.localhost/',
    'http://printer.local/',
    'http://127.0.0.1/',
    'http://127.1/',
    'http://127.0.0.1./',
    'http://2130706433/',
    'http://0x7f000001/',
    'http://0.0.0.0/',
    'http://10.0.0.1/',
    'http://172.16.0.1/',
    'http://172.31.255.255/',
    'http://192.168.1.1/',
    'http://169.254.169.254/',
    'http://100.64.0.1/',
    'http://224.0.0.1/',
    'http://255.255.255.255/',
    'http://[::1]/',
    'http://[::]/',
    'http://[fc00::1]/',
    'http://[fd12:3456::1]/',
    'http://[fe80::1]/',
    'http://[febf::1]/',
    'http://[ff02::1]/',
    'http://[::ffff:127.0.0.1]/',
    'http://[::ffff:8.8.8.8]/',
  ];
  for (const url of blocked) {
    assert.equal(isSafeExternalUrl(url), false, `应拒绝：${url}`);
  }
});

// 无 window 环境（Node）下打开外链必须返回 false。
await test('openExternalUrl 无 window 时返回 false', async () => {
  const globalRef = globalThis as unknown as { window?: unknown };
  const original = globalRef.window;
  delete globalRef.window;
  try {
    assert.equal(openExternalUrl('https://example.com'), false);
    assert.equal(openExternalUrl('javascript:alert(1)'), false);
  } finally {
    if (original !== undefined) globalRef.window = original;
  }
});

// 存在 window 时以 _blank 与 noopener,noreferrer 打开合法外链，非法或内网地址不调用 window.open。
await test('openExternalUrl 存在 window 时安全打开合法外链', async () => {
  const globalRef = globalThis as unknown as { window?: { open?: (...args: string[]) => unknown } };
  const original = globalRef.window;
  const calls: string[][] = [];
  globalRef.window = {
    open: (...args: string[]) => {
      calls.push(args);
      return null;
    },
  };
  try {
    assert.equal(openExternalUrl('https://example.com/path?q=1'), true);
    assert.deepEqual(calls, [['https://example.com/path?q=1', '_blank', 'noopener,noreferrer']]);
    assert.equal(openExternalUrl('file:///C:/secret.txt'), false);
    assert.equal(openExternalUrl('relative/path'), false);
    assert.equal(openExternalUrl('http://127.0.0.1/'), false);
    assert.equal(openExternalUrl('http://localhost/'), false);
    assert.equal(calls.length, 1, '非法地址不调用 window.open');
  } finally {
    if (original === undefined) delete globalRef.window;
    else globalRef.window = original;
  }
});

// 轻量测试运行器：依次执行用例并输出 ok 行，失败时抛出错误导致进程退出。
async function test(name: string, fn: () => void | Promise<void>) {
  await Promise.resolve()
    .then(fn)
    .then(() => console.log('ok', name));
}
