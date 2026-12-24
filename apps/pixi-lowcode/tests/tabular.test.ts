/**
 * 表格文本解析测试：CSV/TSV/分号自动探测、引号与转义、字段内换行、
 * BOM 与换行兼容、空行处理、表头清洗、截断与空输入，
 * 以及数值列推断、图表数据转换与表格节点列宽权重估算。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  inferColumnNumber,
  parseDelimitedText,
  tableToChartData,
  tableToTableNodeData,
  type ParsedTable,
} from '@/shared/tabular';

test('自动探测逗号分隔', () => {
  const table = parseDelimitedText('名称,一月,二月\n苹果,10,20\n香蕉,15,25');
  assert.equal(table.delimiter, ',');
  assert.deepEqual(table.headers, ['名称', '一月', '二月']);
  assert.deepEqual(table.rows, [
    ['苹果', '10', '20'],
    ['香蕉', '15', '25'],
  ]);
  assert.equal(table.rowCount, 2);
  assert.equal(table.columnCount, 3);
});

test('自动探测制表符（Excel 粘贴）与分号', () => {
  const tsv = parseDelimitedText('名称\t一月\t二月\n苹果\t10\t20');
  assert.equal(tsv.delimiter, '\t');
  assert.deepEqual(tsv.headers, ['名称', '一月', '二月']);
  assert.deepEqual(tsv.rows, [['苹果', '10', '20']]);

  const semi = parseDelimitedText('名称;一月;二月\n苹果;10;20');
  assert.equal(semi.delimiter, ';');
  assert.deepEqual(semi.headers, ['名称', '一月', '二月']);

  // 制表符与逗号数量相同时优先制表符
  const tie = parseDelimitedText('a\tb,c\nd\te,f');
  assert.equal(tie.delimiter, '\t');
  assert.deepEqual(tie.headers, ['a', 'b,c']);
});

test('显式指定分隔符覆盖自动探测', () => {
  const comma = parseDelimitedText('a;b;c\n1;2;3', { delimiter: ',' });
  assert.equal(comma.delimiter, ',');
  assert.deepEqual(comma.headers, ['a;b;c']);

  const semi = parseDelimitedText('a,b\n1,2', { delimiter: ';' });
  assert.equal(semi.delimiter, ';');
  assert.equal(semi.columnCount, 1);
});

test('引号字段、字段内分隔符与双引号转义', () => {
  const text = '名称,备注\n"苹果, 红富士","他说 ""好吃"""\n"单引号 ""文本""",普通';
  const table = parseDelimitedText(text);
  assert.deepEqual(table.headers, ['名称', '备注']);
  assert.deepEqual(table.rows, [
    ['苹果, 红富士', '他说 "好吃"'],
    ['单引号 "文本"', '普通'],
  ]);
});

test('引号字段内换行保留且不拆行', () => {
  const text = '名称,说明\nA,"第一行\n第二行"\nB,单行';
  const table = parseDelimitedText(text);
  assert.equal(table.rowCount, 2);
  assert.equal(table.rows[0][1], '第一行\n第二行');
  assert.deepEqual(table.rows[1], ['B', '单行']);
});

test('去除 BOM 并兼容 CRLF 与单独 CR 换行', () => {
  const table = parseDelimitedText('\uFEFF名称,数值\r\nA,1\rB,2\r\nC,3');
  assert.equal(table.delimiter, ',');
  assert.deepEqual(table.headers, ['名称', '数值']);
  assert.deepEqual(table.rows, [
    ['A', '1'],
    ['B', '2'],
    ['C', '3'],
  ]);

  // 带引号的 CRLF 字段内换行也统一为 \n
  const quoted = parseDelimitedText('名称,说明\r\nA,"第一行\r\n第二行"\r\n');
  assert.equal(quoted.rows[0][1], '第一行\n第二行');
});

test('跳过空行但保留中间空单元格', () => {
  const text = 'a,b,c\n\n1,,3\n   \n,2,\n\n';
  const table = parseDelimitedText(text);
  assert.deepEqual(table.headers, ['a', 'b', 'c']);
  assert.deepEqual(table.rows, [
    ['1', '', '3'],
    ['', '2', ''],
  ]);
  assert.equal(table.rowCount, 2);
});

test('重复表头去重、空表头命名为列N', () => {
  const table = parseDelimitedText('名称,,名称,名称\nA,B,C,D');
  assert.deepEqual(table.headers, ['名称', '列2', '名称_2', '名称_3']);
  assert.deepEqual(table.rows, [['A', 'B', 'C', 'D']]);

  const collision = parseDelimitedText(',列1\nA,B');
  assert.deepEqual(collision.headers, ['列1', '列1_2']);
});

test('无表头时自动生成列名', () => {
  const table = parseDelimitedText('1,2,3\n4,5,6', { hasHeader: false });
  assert.deepEqual(table.headers, ['列1', '列2', '列3']);
  assert.deepEqual(table.rows, [
    ['1', '2', '3'],
    ['4', '5', '6'],
  ]);
  assert.equal(table.rowCount, 2);
  assert.equal(table.columnCount, 3);
});

test('列数不齐时按最宽行补齐空字符串', () => {
  const table = parseDelimitedText('a,b\n1,2,3\n4');
  assert.equal(table.columnCount, 3);
  assert.deepEqual(table.headers, ['a', 'b', '列3']);
  assert.deepEqual(table.rows, [
    ['1', '2', '3'],
    ['4', '', ''],
  ]);

  // 表头比数据行长时，数据行也补齐到表头宽度
  const wideHeader = parseDelimitedText('a,b,c,d\n1\n2,3');
  assert.equal(wideHeader.columnCount, 4);
  assert.deepEqual(wideHeader.headers, ['a', 'b', 'c', 'd']);
  assert.deepEqual(wideHeader.rows, [
    ['1', '', '', ''],
    ['2', '3', '', ''],
  ]);
});

test('maxRows 与 maxColumns 截断，默认上限 500 行 30 列', () => {
  const table = parseDelimitedText('h1,h2,h3,h4\na,1,x,y\nb,2,p,q\nc,3,m,n', { maxRows: 2, maxColumns: 2 });
  assert.deepEqual(table.headers, ['h1', 'h2']);
  assert.deepEqual(table.rows, [
    ['a', '1'],
    ['b', '2'],
  ]);
  assert.equal(table.rowCount, 2);
  assert.equal(table.columnCount, 2);

  // maxRows 为 0 时保留表头、无数据行
  const noRows = parseDelimitedText('h1,h2\na,1', { maxRows: 0 });
  assert.deepEqual(noRows.headers, ['h1', 'h2']);
  assert.deepEqual(noRows.rows, []);
  assert.equal(noRows.rowCount, 0);

  // 默认上限：505 行 32 列被截为 500 行 30 列
  const columnCount = 32;
  const headerLine = Array.from({ length: columnCount }, (_, i) => `c${i + 1}`).join(',');
  const bodyLine = Array.from({ length: columnCount }, (_, i) => String(i + 1)).join(',');
  const lines = [headerLine];
  for (let i = 0; i < 505; i++) lines.push(bodyLine);
  const limited = parseDelimitedText(lines.join('\n'));
  assert.equal(limited.rowCount, 500);
  assert.equal(limited.columnCount, 30);
  assert.equal(limited.headers.length, 30);
  assert.equal(limited.rows[0].length, 30);
});

test('空输入返回空表格结构', () => {
  const expected: ParsedTable = {
    headers: [],
    rows: [],
    delimiter: ',',
    rowCount: 0,
    columnCount: 0,
  };
  assert.deepEqual(parseDelimitedText(''), expected);
  assert.deepEqual(parseDelimitedText('   \n\t  '), expected);
  assert.deepEqual(parseDelimitedText('\uFEFF'), expected);
  // 空输入固定返回逗号分隔符
  assert.deepEqual(parseDelimitedText('', { delimiter: '\t' }), expected);
});

test('inferColumnNumber 判断整列是否可解析为数字', () => {
  const rows = [
    ['1', '苹果', ''],
    ['', '', '3.5'],
    [' 2.5 ', '12abc', ''],
  ];
  assert.equal(inferColumnNumber(rows, 0), true);
  assert.equal(inferColumnNumber(rows, 1), false);
  assert.equal(inferColumnNumber(rows, 2), true);
  // 全空列不算数字列
  assert.equal(inferColumnNumber([[''], ['  ']], 0), false);
  // 越界或负索引
  assert.equal(inferColumnNumber(rows, 3), false);
  assert.equal(inferColumnNumber(rows, -1), false);
  assert.equal(inferColumnNumber([], 0), false);
  // 无穷与非数字文本不算
  assert.equal(inferColumnNumber([['Infinity']], 0), false);
  assert.equal(inferColumnNumber([['1,000']], 0), false);
});

test('tableToChartData：首列作分类，数值列生成 series，非数值列默认跳过', () => {
  const table = parseDelimitedText('地区,销量,营收,备注\n华东,10,100,x\n华南,20,200,y\n华北,,300,');
  const data = tableToChartData(table);
  assert.deepEqual(data.categories, ['华东', '华南', '华北']);
  assert.deepEqual(data.series, [
    { name: '销量', values: [10, 20, 0] },
    { name: '营收', values: [100, 200, 300] },
  ]);

  const allColumns = tableToChartData(table, { numericColumnsOnly: false });
  assert.deepEqual(allColumns.series, [
    { name: '销量', values: [10, 20, 0] },
    { name: '营收', values: [100, 200, 300] },
    { name: '备注', values: [0, 0, 0] },
  ]);
});

test('tableToChartData：首列全为数值时用行号作分类并纳入 series', () => {
  const table = parseDelimitedText('年份,销量,利润\n2021,10,2\n2022,20,5\n2023,abc,8');
  // 第三行销量非数字，整列不算数值列，但年份与利润列仍为数值列
  const data = tableToChartData(table);
  assert.deepEqual(data.categories, ['1', '2', '3']);
  assert.deepEqual(data.series, [
    { name: '年份', values: [2021, 2022, 2023] },
    { name: '利润', values: [2, 5, 8] },
  ]);

  const fixed = parseDelimitedText('年份,销量,利润\n2021,10,2\n2022,20,5\n2023,30,8');
  const fixedData = tableToChartData(fixed);
  assert.deepEqual(fixedData.categories, ['1', '2', '3']);
  assert.deepEqual(fixedData.series, [
    { name: '年份', values: [2021, 2022, 2023] },
    { name: '销量', values: [10, 20, 30] },
    { name: '利润', values: [2, 5, 8] },
  ]);

  // 行内无法解析的数字在非严格模式下按 0
  const withText = tableToChartData(parseDelimitedText('年份,销量\n2021,10\n2022,abc'), {
    numericColumnsOnly: false,
  });
  assert.deepEqual(withText.series[1], { name: '销量', values: [10, 0] });
});

test('tableToChartData：空表格与纯文本列返回空 series', () => {
  assert.deepEqual(tableToChartData(parseDelimitedText('')), { categories: [], series: [] });

  const textOnly = parseDelimitedText('名称,备注\nA,B\nC,D');
  const data = tableToChartData(textOnly);
  assert.deepEqual(data.categories, ['A', 'C']);
  assert.deepEqual(data.series, []);

  // 空分类标签回退为行号
  const blankLabels = parseDelimitedText('名称,数值\n,1\nB,2');
  assert.deepEqual(tableToChartData(blankLabels).categories, ['1', 'B']);
});

test('tableToTableNodeData：列头、行数据与列宽权重估算', () => {
  const table = parseDelimitedText('名称,详细说明文字比较长的一列,空\nA,短,\n很长很长很长的名称,这是一段比较长的描述文本内容,x');
  const node = tableToTableNodeData(table);
  assert.deepEqual(node.columns, ['名称', '详细说明文字比较长的一列', '空']);
  assert.deepEqual(node.rows, [
    ['A', '短', ''],
    ['很长很长很长的名称', '这是一段比较长的描述文本内容', 'x'],
  ]);
  // 最长文本长度分别为 9、14、1，权重公式 0.6 + 长度 * 0.12，保留两位小数
  assert.deepEqual(node.columnWeights, [1.68, 2.28, 0.72]);

  // 权重夹在 0.6~2.5 之间
  const extreme = tableToTableNodeData({
    headers: ['', 'x'.repeat(40)],
    rows: [['', 'y']],
    delimiter: ',',
    rowCount: 1,
    columnCount: 2,
  });
  assert.deepEqual(extreme.columnWeights, [0.6, 2.5]);

  // 返回副本，不与原表共享数组
  node.rows[0][0] = '修改';
  node.columns[0] = '修改';
  assert.equal(table.rows[0][0], 'A');
  assert.equal(table.headers[0], '名称');
});
