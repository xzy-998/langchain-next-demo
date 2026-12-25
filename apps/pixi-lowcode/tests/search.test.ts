/**
 * 项目文本搜索与批量替换模块（src/shared/search.ts）单元测试：
 * 覆盖空查询、大小写敏感、页面名称与备注、分组递归、各类型节点文本字段、
 * 命中位置与摘要、深拷贝替换、次数限制、范围限定、同字段多次命中与字面量替换。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { replaceProjectText, searchProjectText } from '@/shared/search';
import { createNode, createPage } from '@/shared/defaults';
import type { Page, SceneNode } from '@/shared/types';

/** 构造带指定节点与备注的测试页面 */
function makePage(id: string, name: string, nodes: SceneNode[] = [], notes = ''): Page {
  const page = createPage(name);
  page.id = id;
  page.nodes = nodes;
  page.notes = notes;
  return page;
}

test('空查询与纯空白查询返回空结果', () => {
  const pages = [makePage('p1', '封面', [createNode('text', { id: 't1', text: '任意文本' })])];
  assert.deepEqual(searchProjectText(pages, ''), []);
  assert.deepEqual(searchProjectText(pages, '   '), []);
  assert.deepEqual(searchProjectText(pages, '\n\t '), []);
});

test('大小写敏感与不敏感搜索使用 toLocaleLowerCase 匹配', () => {
  const text = createNode('text', { id: 't1', name: '标题', text: 'Hello World hello HELLO' });
  const pages = [makePage('p1', '页', [text])];

  const insensitive = searchProjectText(pages, '  hello  ');
  assert.equal(insensitive.length, 3);
  assert.deepEqual(
    insensitive.map((match) => match.start),
    [0, 12, 18],
  );
  for (const match of insensitive) {
    assert.equal(match.length, 5);
    assert.equal(match.value, text.text);
    assert.equal(match.field, 'text');
    assert.equal(match.fieldLabel, '正文');
    assert.equal(match.nodeId, 't1');
    assert.equal(match.nodeName, '标题');
  }

  const sensitive = searchProjectText(pages, 'hello', { caseSensitive: true });
  assert.equal(sensitive.length, 1);
  assert.equal(sensitive[0].start, 12);

  assert.equal(searchProjectText(pages, 'HELLO', { caseSensitive: true })[0].start, 18);
});

test('页面名称与备注可搜索，页面字段 nodeId 为空且 nodeName 回退为页面', () => {
  const page = makePage('p1', '封面页', [], '这是页面备注内容');
  const matches = searchProjectText([page], '页');
  assert.equal(matches.length, 2);
  const nameMatch = matches.find((match) => match.field === 'page.name');
  assert.ok(nameMatch);
  assert.equal(nameMatch.pageIndex, 0);
  assert.equal(nameMatch.pageId, 'p1');
  assert.equal(nameMatch.pageName, '封面页');
  assert.equal(nameMatch.nodeId, '');
  assert.equal(nameMatch.nodeName, '封面页');
  assert.equal(nameMatch.fieldLabel, '页面名称');
  assert.equal(nameMatch.start, 2);

  const notesMatch = matches.find((match) => match.field === 'page.notes');
  assert.ok(notesMatch);
  assert.equal(notesMatch.nodeId, '');
  assert.equal(notesMatch.nodeName, '封面页');
  assert.equal(notesMatch.fieldLabel, '页面备注');
  assert.equal(notesMatch.start, 2);

  const blankPage = makePage('p2', '', [], '备注关键词');
  const blankMatches = searchProjectText([blankPage], '关键词');
  assert.equal(blankMatches.length, 1);
  assert.equal(blankMatches[0].field, 'page.notes');
  assert.equal(blankMatches[0].pageName, '');
  assert.equal(blankMatches[0].nodeName, '页面');
});

test('分组节点递归搜索子节点与嵌套分组', () => {
  const innerText = createNode('text', { id: 'inner', name: '内层文本', text: '深层关键词' });
  const nestedGroup = createNode('group', { id: 'g2', name: '内层分组', children: [innerText] });
  const button = createNode('button', { id: 'b1', name: '确认按钮', label: '点击关键词' });
  const group = createNode('group', { id: 'g1', name: '外层分组', children: [button, nestedGroup] });
  const pages = [makePage('p1', '页', [group])];

  const matches = searchProjectText(pages, '关键词');
  assert.equal(matches.length, 2);
  assert.deepEqual(
    matches.map((match) => ({ nodeId: match.nodeId, nodeName: match.nodeName, field: match.field })),
    [
      { nodeId: 'b1', nodeName: '确认按钮', field: 'label' },
      { nodeId: 'inner', nodeName: '内层文本', field: 'text' },
    ],
  );
});

test('基础节点字段：文本、按钮、热点、滑块与计时器', () => {
  const nodes: SceneNode[] = [
    createNode('text', { id: 't1', text: '正文令牌' }),
    createNode('button', { id: 'b1', label: '按钮令牌' }),
    createNode('hotspot', { id: 'h1', label: '热点令牌', tip: '提示令牌' }),
    createNode('slider', { id: 's1', label: '滑块令牌' }),
    createNode('timer', { id: 'tm1', finishedText: '结束令牌' }),
  ];
  const pages = [makePage('p1', '页', nodes)];
  const matches = searchProjectText(pages, '令牌');
  assert.deepEqual(
    matches.map((match) => [match.field, match.fieldLabel]),
    [
      ['text', '正文'],
      ['label', '按钮文字'],
      ['label', '热点标签'],
      ['tip', '提示内容'],
      ['label', '滑块标签'],
      ['finishedText', '结束提示'],
    ],
  );
});

test('翻转卡片与选择题各字段均可搜索', () => {
  const flip = createNode('flipCard', { id: 'f1' });
  flip.front.title = '正面标题令牌';
  flip.front.body = '正面正文令牌';
  flip.back.title = '背面标题令牌';
  flip.back.body = '背面正文令牌';
  flip.hint = '翻转提示令牌';

  const quiz = createNode('quizChoice', { id: 'q1' });
  quiz.prefix = '前缀令牌';
  quiz.question = '问题令牌';
  quiz.options = [
    { id: 'o1', text: '选项令牌一', correct: false },
    { id: 'o2', text: '选项令牌二', correct: true },
  ];
  quiz.explanation = '解析令牌';
  quiz.correctText = '答对令牌';
  quiz.wrongText = '答错令牌';

  const matches = searchProjectText([makePage('p1', '页', [flip, quiz])], '令牌');
  assert.deepEqual(
    matches.map((match) => [match.nodeId, match.field, match.fieldLabel]),
    [
      ['f1', 'front.title', '正面标题'],
      ['f1', 'front.body', '正面正文'],
      ['f1', 'back.title', '背面标题'],
      ['f1', 'back.body', '背面正文'],
      ['f1', 'hint', '翻转提示'],
      ['q1', 'prefix', '题目前缀'],
      ['q1', 'question', '题目'],
      ['q1', 'options.0.text', '选项文本'],
      ['q1', 'options.1.text', '选项文本'],
      ['q1', 'explanation', '题目解析'],
      ['q1', 'correctText', '正确提示'],
      ['q1', 'wrongText', '错误提示'],
    ],
  );
});

test('标签页与步骤条子项字段路径与中文名正确', () => {
  const tabs = createNode('tabs', { id: 'tab1' });
  tabs.items = [
    { id: 'i1', label: '标签令牌一', title: '标题令牌一', body: '正文令牌一', icon: '' },
    { id: 'i2', label: '标签令牌二', title: '标题令牌二', body: '正文令牌二', icon: '' },
  ];
  const stepper = createNode('stepper', { id: 'st1' });
  stepper.steps = [
    { id: 's1', title: '步骤令牌一', desc: '说明令牌一', icon: '' },
    { id: 's2', title: '步骤令牌二', desc: '说明令牌二', icon: '' },
  ];

  const matches = searchProjectText([makePage('p1', '页', [tabs, stepper])], '令牌');
  const tabFields = matches.filter((match) => match.nodeId === 'tab1').map((match) => match.field);
  assert.deepEqual(tabFields, [
    'items.0.label',
    'items.0.title',
    'items.0.body',
    'items.1.label',
    'items.1.title',
    'items.1.body',
  ]);
  const stepMatches = matches.filter((match) => match.nodeId === 'st1');
  assert.deepEqual(
    stepMatches.map((match) => [match.field, match.fieldLabel]),
    [
      ['steps.0.title', '步骤标题'],
      ['steps.0.desc', '步骤说明'],
      ['steps.1.title', '步骤标题'],
      ['steps.1.desc', '步骤说明'],
    ],
  );
});

test('代码块与填空题字段（文件名、代码、填空标签与占位）', () => {
  const code = createNode('codeBlock', { id: 'c1' });
  code.filename = '示例令牌.js';
  code.code = 'const value = "代码令牌";\nconsole.log(value);';

  const fill = createNode('fillBlank', { id: 'fb1' });
  fill.prefix = '填空前缀令牌';
  fill.question = '填空题目令牌';
  fill.blanks = [
    { id: 'k1', label: '第一空令牌', placeholder: '占位令牌一', answers: ['答案'], width: 120 },
    { id: 'k2', label: '第二空令牌', placeholder: '占位令牌二', answers: [], width: 120 },
  ];
  fill.explanation = '填空解析令牌';
  fill.correctText = '填空答对令牌';
  fill.wrongText = '填空答错令牌';

  const matches = searchProjectText([makePage('p1', '页', [code, fill])], '令牌');
  assert.deepEqual(
    matches.map((match) => [match.nodeId, match.field, match.fieldLabel]),
    [
      ['c1', 'filename', '文件名'],
      ['c1', 'code', '代码'],
      ['fb1', 'prefix', '题目前缀'],
      ['fb1', 'question', '题目'],
      ['fb1', 'blanks.0.label', '填空标签'],
      ['fb1', 'blanks.0.placeholder', '填空占位提示'],
      ['fb1', 'blanks.1.label', '填空标签'],
      ['fb1', 'blanks.1.placeholder', '填空占位提示'],
      ['fb1', 'explanation', '题目解析'],
      ['fb1', 'correctText', '正确提示'],
      ['fb1', 'wrongText', '错误提示'],
    ],
  );
});

test('拖拽排序与连线配对字段全部覆盖', () => {
  const sortable = createNode('sortable', { id: 'so1' });
  sortable.prompt = '排序题目令牌';
  sortable.items = [
    { id: 'it1', text: '条目令牌一' },
    { id: 'it2', text: '条目令牌二' },
  ];
  sortable.explanation = '排序解析令牌';
  sortable.correctText = '排序正确令牌';
  sortable.wrongText = '排序错误令牌';

  const matching = createNode('matching', { id: 'ma1' });
  matching.prompt = '配对题目令牌';
  matching.leftTitle = '左侧标题令牌';
  matching.rightTitle = '右侧标题令牌';
  matching.pairs = [
    { id: 'pa1', left: '左侧令牌一', right: '右侧令牌一' },
    { id: 'pa2', left: '左侧令牌二', right: '右侧令牌二' },
  ];
  matching.explanation = '配对解析令牌';
  matching.correctText = '配对正确令牌';
  matching.wrongText = '配对错误令牌';

  const matches = searchProjectText([makePage('p1', '页', [sortable, matching])], '令牌');
  assert.deepEqual(
    matches.map((match) => [match.nodeId, match.field, match.fieldLabel]),
    [
      ['so1', 'prompt', '题目说明'],
      ['so1', 'items.0.text', '条目文本'],
      ['so1', 'items.1.text', '条目文本'],
      ['so1', 'explanation', '题目解析'],
      ['so1', 'correctText', '正确提示'],
      ['so1', 'wrongText', '错误提示'],
      ['ma1', 'prompt', '题目说明'],
      ['ma1', 'leftTitle', '左侧标题'],
      ['ma1', 'rightTitle', '右侧标题'],
      ['ma1', 'pairs.0.left', '左侧文本'],
      ['ma1', 'pairs.0.right', '右侧文本'],
      ['ma1', 'pairs.1.left', '左侧文本'],
      ['ma1', 'pairs.1.right', '右侧文本'],
      ['ma1', 'explanation', '题目解析'],
      ['ma1', 'correctText', '正确提示'],
      ['ma1', 'wrongText', '错误提示'],
    ],
  );
});

test('表格单元格与图表分类、系列名称可搜索', () => {
  const table = createNode('table', { id: 'tb1' });
  table.columns = ['指标令牌', '目标令牌'];
  table.rows = [
    ['单元令牌一', '单元令牌二'],
    ['单元令牌三', ''],
  ];
  const chart = createNode('chart', { id: 'ch1' });
  chart.title = '图表标题令牌';
  chart.categories = ['分类令牌一', '分类令牌二'];
  chart.series = [
    { name: '系列令牌一', values: [1, 2], color: '' },
    { name: '系列令牌二', values: [3, 4], color: '' },
  ];

  const matches = searchProjectText([makePage('p1', '页', [table, chart])], '令牌');
  assert.deepEqual(
    matches.map((match) => [match.nodeId, match.field, match.fieldLabel]),
    [
      ['tb1', 'columns.0', '列标题'],
      ['tb1', 'columns.1', '列标题'],
      ['tb1', 'rows.0.0', '表格单元格'],
      ['tb1', 'rows.0.1', '表格单元格'],
      ['tb1', 'rows.1.0', '表格单元格'],
      ['ch1', 'title', '图表标题'],
      ['ch1', 'categories.0', '分类名称'],
      ['ch1', 'categories.1', '分类名称'],
      ['ch1', 'series.0.name', '系列名称'],
      ['ch1', 'series.1.name', '系列名称'],
    ],
  );
});

test('无内容文本的节点类型与非内容字段不会被搜索', () => {
  const nodes: SceneNode[] = [
    createNode('image', { id: 'im1', name: '图片名称令牌' }),
    createNode('icon', { id: 'ic1', name: '图标名称令牌' }),
    createNode('shape', { id: 'sh1', name: '形状名称令牌' }),
    createNode('progress', { id: 'pr1', name: '进度名称令牌' }),
    createNode('effect', { id: 'ef1', name: '特效名称令牌' }),
    createNode('text', { id: 't1', name: '文本节点名称令牌', text: '普通正文' }),
  ];
  assert.deepEqual(searchProjectText([makePage('p1', '普通页', nodes)], '令牌'), []);
});

test('同一字段多次命中的 start 与摘要上下文正确', () => {
  const repeated = createNode('text', { id: 't1', text: '目标目标目标' });
  const matches = searchProjectText([makePage('p1', '页', [repeated])], '目标');
  assert.equal(matches.length, 3);
  assert.deepEqual(
    matches.map((match) => match.start),
    [0, 2, 4],
  );
  for (const match of matches) {
    assert.equal(match.length, 2);
    assert.equal(match.value, '目标目标目标');
    assert.equal(match.preview, '目标目标目标');
  }

  const longText = `${'前'.repeat(20)}目标${'后'.repeat(20)}`;
  const longNode = createNode('text', { id: 't2', text: longText });
  const [longMatch] = searchProjectText([makePage('p2', '页', [longNode])], '目标');
  assert.ok(longMatch);
  assert.equal(longMatch.start, 20);
  assert.ok(longMatch.preview.startsWith('…'));
  assert.ok(longMatch.preview.endsWith('…'));
  assert.ok(longMatch.preview.includes('目标'));
  assert.equal(longMatch.preview.length, 2 + 14 + 2 + 14);
});

test('replaceProjectText 默认替换全部且深拷贝不修改入参', () => {
  const text = createNode('text', { id: 't1', text: '你好世界' });
  const button = createNode('button', { id: 'b1', label: '你好按钮' });
  const pages = [makePage('p1', '页面', [text, button])];

  const result = replaceProjectText(pages, '你好', '您好');
  assert.equal(result.count, 2);
  assert.notEqual(result.pages, pages);
  assert.notEqual(result.pages[0], pages[0]);
  assert.notEqual(result.pages[0].nodes[0], pages[0].nodes[0]);

  const resultText = result.pages[0].nodes[0];
  const resultButton = result.pages[0].nodes[1];
  assert.equal(resultText.type, 'text');
  assert.equal(resultText.text, '您好世界');
  assert.equal(resultButton.type, 'button');
  assert.equal(resultButton.label, '您好按钮');

  // 原数组及其节点保持不变
  assert.equal(pages[0].nodes[0].type, 'text');
  assert.equal((pages[0].nodes[0] as typeof text).text, '你好世界');
  assert.equal((pages[0].nodes[1] as typeof button).label, '你好按钮');
});

test('replaceProjectText 的 limit 限制总替换次数并按顺序截断', () => {
  const first = createNode('text', { id: 't1', text: 'aa' });
  const second = createNode('text', { id: 't2', text: 'aa' });
  const pages = [makePage('p1', '页', [first, second])];

  const limited = replaceProjectText(pages, 'a', 'b', { limit: 3 });
  assert.equal(limited.count, 3);
  assert.equal((limited.pages[0].nodes[0] as typeof first).text, 'bb');
  assert.equal((limited.pages[0].nodes[1] as typeof second).text, 'ba');

  const zero = replaceProjectText(pages, 'a', 'b', { limit: 0 });
  assert.equal(zero.count, 0);
  assert.equal((zero.pages[0].nodes[0] as typeof first).text, 'aa');
});

test('replaceProjectText 按 pageIndex、nodeId 与 field 限定替换范围', () => {
  const n1 = createNode('text', { id: 'n1', name: '节点一', text: '关键词' });
  const n2 = createNode('text', { id: 'n2', name: '节点二', text: '关键词' });
  const pages = [
    makePage('p1', '关键词页面', [n1], '关键词备注'),
    makePage('p2', '普通页面', [n2], ''),
  ];

  const byPage = replaceProjectText(pages, '关键词', '替换', { pageIndex: 1 });
  assert.equal(byPage.count, 1);
  assert.equal(byPage.pages[0].name, '关键词页面');
  assert.equal(byPage.pages[1].nodes.length, 1);
  assert.equal((byPage.pages[1].nodes[0] as typeof n2).text, '替换');

  const byNode = replaceProjectText(pages, '关键词', '替换', { nodeId: 'n1' });
  assert.equal(byNode.count, 1);
  assert.equal((byNode.pages[0].nodes[0] as typeof n1).text, '替换');
  assert.equal(byNode.pages[0].name, '关键词页面');
  assert.equal(byNode.pages[0].notes, '关键词备注');
  assert.equal((byNode.pages[1].nodes[0] as typeof n2).text, '关键词');

  const byField = replaceProjectText(pages, '关键词', '替换', { field: 'text' });
  assert.equal(byField.count, 2);
  assert.equal(byField.pages[0].name, '关键词页面');
  assert.equal(byField.pages[0].notes, '关键词备注');
  assert.equal((byField.pages[0].nodes[0] as typeof n1).text, '替换');
  assert.equal((byField.pages[1].nodes[0] as typeof n2).text, '替换');

  const byPageField = replaceProjectText(pages, '关键词', '替换', { field: 'page.name' });
  assert.equal(byPageField.count, 1);
  assert.equal(byPageField.pages[0].name, '替换页面');
  assert.equal(byPageField.pages[0].notes, '关键词备注');
});

test('replaceProjectText 指定 start 时只替换该位置的命中', () => {
  const node = createNode('text', { id: 't1', name: '标题', text: '项目 项目 项目' });
  const pages = [makePage('p1', '页', [node])];
  const matches = searchProjectText(pages, '项目');
  assert.equal(matches.length, 3);

  const third = replaceProjectText(pages, '项目', '方案', { start: matches[2].start, limit: 1, nodeId: 't1', field: 'text' });
  assert.equal(third.count, 1);
  assert.equal((third.pages[0].nodes[0] as typeof node).text, '项目 项目 方案');

  const middle = replaceProjectText(pages, '项目', '方案', { start: matches[1].start, limit: 1, nodeId: 't1', field: 'text' });
  assert.equal(middle.count, 1);
  assert.equal((middle.pages[0].nodes[0] as typeof node).text, '项目 方案 项目');

  const stale = replaceProjectText(pages, '项目', '方案', { start: 1, limit: 1, nodeId: 't1', field: 'text' });
  assert.equal(stale.count, 0);
  assert.equal((stale.pages[0].nodes[0] as typeof node).text, '项目 项目 项目');
});

test('replaceProjectText 支持页面级字段与 nodeId 空字符串过滤', () => {
  const node = createNode('text', { id: 'n1', text: '旧词正文' });
  const pages = [makePage('p1', '旧词标题', [node], '旧词备注')];

  const byPageLevel = replaceProjectText(pages, '旧词', '新词', { nodeId: '' });
  assert.equal(byPageLevel.count, 2);
  assert.equal(byPageLevel.pages[0].name, '新词标题');
  assert.equal(byPageLevel.pages[0].notes, '新词备注');
  assert.equal((byPageLevel.pages[0].nodes[0] as typeof node).text, '旧词正文');

  const byNotes = replaceProjectText(pages, '旧词', '新词', { field: 'page.notes' });
  assert.equal(byNotes.count, 1);
  assert.equal(byNotes.pages[0].name, '旧词标题');
  assert.equal(byNotes.pages[0].notes, '新词备注');
});

test('replaceProjectText 同一字段多次命中均正确替换（含长度变化与删除）', () => {
  const node = createNode('text', { id: 't1', text: 'abXabYab' });
  const pages = [makePage('p1', '页', [node])];

  const expanded = replaceProjectText(pages, 'ab', 'ZZZ');
  assert.equal(expanded.count, 3);
  assert.equal((expanded.pages[0].nodes[0] as typeof node).text, 'ZZZXZZZYZZZ');

  const removed = replaceProjectText(pages, 'ab', '');
  assert.equal(removed.count, 3);
  assert.equal((removed.pages[0].nodes[0] as typeof node).text, 'XY');

  const shrink = replaceProjectText(pages, 'abXabYab', 'ok');
  assert.equal(shrink.count, 1);
  assert.equal((shrink.pages[0].nodes[0] as typeof node).text, 'ok');
});

test('replaceProjectText 特殊字符按字面量处理且查询按纯文本匹配', () => {
  const node = createNode('text', { id: 't1', text: '价格 a.b axb a.b' });
  const pages = [makePage('p1', '页', [node])];

  const literalReplacement = replaceProjectText(pages, 'a.b', "$& $1 $$ $'");
  assert.equal(literalReplacement.count, 2);
  assert.equal(
    (literalReplacement.pages[0].nodes[0] as typeof node).text,
    "价格 $& $1 $$ $' axb $& $1 $$ $'",
  );

  const plainQuery = createNode('text', { id: 't2', text: '价格 [x](y)+*?' });
  const plain = replaceProjectText([makePage('p1', '页', [plainQuery])], '[x](y)+*?', '结果$0');
  assert.equal(plain.count, 1);
  assert.equal((plain.pages[0].nodes[0] as typeof plainQuery).text, '价格 结果$0');
});

test('replaceProjectText 不区分大小写时保留替换文本原样写入', () => {
  const node = createNode('text', { id: 't1', text: 'Hello hello HELLO' });
  const pages = [makePage('p1', '页', [node])];

  const result = replaceProjectText(pages, 'hello', 'World');
  assert.equal(result.count, 3);
  assert.equal((result.pages[0].nodes[0] as typeof node).text, 'World World World');

  const sensitive = replaceProjectText(pages, 'hello', 'World', { caseSensitive: true });
  assert.equal(sensitive.count, 1);
  assert.equal((sensitive.pages[0].nodes[0] as typeof node).text, 'Hello World HELLO');
});

test('replaceProjectText 空查询返回原样引用且替换后保留其他字段与结构', () => {
  const text = createNode('text', { id: 't1', name: '节点名称不变', text: '待替换文本' });
  const nested = createNode('group', {
    id: 'g1',
    name: '分组',
    children: [createNode('button', { id: 'b1', name: '按钮', label: '待替换按钮' })],
  });
  const pages = [makePage('p1', '页面', [text, nested], '备注')];

  const empty = replaceProjectText(pages, '   ', '替换');
  assert.equal(empty.count, 0);
  assert.equal(empty.pages, pages);

  const result = replaceProjectText(pages, '待替换', '已替换');
  assert.equal(result.count, 2);
  assert.equal(result.pages[0].id, 'p1');
  const resultText = result.pages[0].nodes[0];
  assert.equal(resultText.id, 't1');
  assert.equal(resultText.name, '节点名称不变');
  assert.equal(resultText.x, text.x);
  assert.equal(resultText.type, 'text');
  if (resultText.type === 'text') {
    assert.deepEqual(resultText.style, text.style);
    assert.equal(resultText.text, '已替换文本');
  }

  const resultGroup = result.pages[0].nodes[1];
  assert.equal(resultGroup.id, 'g1');
  assert.equal(resultGroup.type, 'group');
  if (resultGroup.type === 'group') {
    assert.equal(resultGroup.children.length, 1);
    assert.equal(resultGroup.children[0].id, 'b1');
    const child = resultGroup.children[0];
    assert.equal(child.type === 'button' ? child.label : '', '已替换按钮');
  }
  assert.equal((pages[0].nodes[0] as typeof text).text, '待替换文本');
});
