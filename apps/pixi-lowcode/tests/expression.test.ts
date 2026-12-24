/**
 * 安全表达式求值与模板文本测试：
 * 覆盖四则运算与优先级、括号、幂右结合、字符串与转义、比较与逻辑短路、三元惰性分支、
 * 内置函数、中文与带点变量名、除零与语法错误、浮点尾差格式化、真值判定，
 * 以及模板插值、管道默认值、转义占位符、变量提取与快速路径。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  BUILTIN_FUNCTION_NAMES,
  evaluateExpression,
  isTruthyValue,
} from '@/shared/expression';
import type { ExpressionContext, ExpressionResult } from '@/shared/expression';
import {
  extractTemplateVariables,
  hasTemplateVariables,
  interpolateText,
} from '@/shared/templateText';

const EMPTY_CONTEXT: ExpressionContext = { variables: {} };

/** 用变量表构造求值上下文 */
function ctx(variables: Record<string, string> = {}): ExpressionContext {
  return { variables };
}

/** 求值表达式并断言成功，返回格式化后的字符串值 */
function valueOf(expression: string, variables: Record<string, string> = {}): string {
  const result = evaluateExpression(expression, ctx(variables));
  assert.equal(result.ok, true, `表达式应求值成功：${expression}，错误：${result.error ?? ''}`);
  return result.value;
}

/** 求值表达式并断言失败，返回中文错误信息 */
function errorOf(expression: string, variables: Record<string, string> = {}): string {
  const result = evaluateExpression(expression, ctx(variables));
  assert.equal(result.ok, false, `表达式应求值失败：${expression}`);
  assert.equal(result.value, '', '失败时结果值应为空字符串');
  assert.equal(typeof result.error, 'string');
  assert.ok((result.error ?? '').length > 0, '失败时应给出中文错误');
  return result.error ?? '';
}

test('四则运算：优先级、结合性与括号', () => {
  assert.equal(valueOf('1 + 2 * 3'), '7');
  assert.equal(valueOf('(1 + 2) * 3'), '9');
  assert.equal(valueOf('10 - 4 / 2'), '8');
  assert.equal(valueOf('7 % 4'), '3');
  assert.equal(valueOf('1 + 2 * 3 - 4 / 2 + 1'), '6');
  assert.equal(valueOf('((2 + 3) * (4 - 1))'), '15');
  assert.equal(valueOf('20 / 5 / 2'), '2', '除法左结合');
  assert.equal(valueOf('10 - 3 - 2'), '5', '减法左结合');

  assert.equal(valueOf('-3 + 5'), '2');
  assert.equal(valueOf('2 * -3'), '-6');
  assert.equal(valueOf('-(2 + 3)'), '-5');
  assert.equal(valueOf('+5'), '5');
  assert.equal(valueOf('-(-2)'), '2');
});

test('幂运算：右结合、一元负号与乘除法优先级', () => {
  assert.equal(valueOf('2 ^ 3 ^ 2'), '512');
  assert.equal(valueOf('(2 ^ 3) ^ 2'), '64');
  assert.equal(valueOf('-2 ^ 2'), '-4');
  assert.equal(valueOf('(-2) ^ 2'), '4');
  assert.equal(valueOf('2 ^ -1'), '0.5');
  assert.equal(valueOf('2 * 3 ^ 2'), '18');
  assert.equal(valueOf('2 ^ 3 * 2'), '16');
  assert.equal(valueOf('9 ^ 0.5'), '3');
});

test('字符串字面量：单双引号、转义与加号拼接', () => {
  assert.equal(valueOf("'a' + 'b'"), 'ab');
  assert.equal(valueOf("\"你好\" + ' ' + '世界'"), '你好 世界');
  assert.equal(valueOf("'v' + 1"), 'v1');
  assert.equal(valueOf("1 + 'v'"), '1v');
  assert.equal(valueOf("'a' + 1 + 2"), 'a12', '从左到右先拼再接');
  assert.equal(valueOf("name + '同学'", { name: '张三' }), '张三同学');

  assert.equal(valueOf("'a\\nb\\tc\\\\d'"), 'a\nb\tc\\d');
  assert.equal(valueOf("\"it's\""), "it's");
  assert.equal(valueOf("'say \"hi\"'"), 'say "hi"');
  assert.equal(valueOf("'quote\\'s'"), "quote's");
  assert.equal(valueOf("'未知转义\\x'"), '未知转义x', '未知转义保留后续字符');
});

test('加法：数字字符串按数值相加，非数字字符串参与拼接', () => {
  const numeric = evaluateExpression("'5' + 3", EMPTY_CONTEXT);
  assert.deepEqual(numeric, { ok: true, value: '8', number: 8 });

  assert.equal(valueOf('score + 10', { score: '90' }), '100');
  assert.equal(valueOf('score + other', { score: '90', other: '8' }), '98');
  assert.equal(valueOf('score + \'分\'', { score: '90' }), '90分');
  assert.equal(valueOf('score * 2', { score: '90' }), '180');
  assert.equal(valueOf("'3.5' - 1"), '2.5');
  assert.equal(valueOf("'' + 5"), '5');
  assert.equal(valueOf("'abc' + 2"), 'abc2');
  assert.equal(valueOf("'abc' * 2"), '0', '算术中非数字字符串按 0 处理');
  assert.equal(valueOf("'abc' - 3"), '-3');
});

test('比较运算：数字与数字字符串按数值，其余按字符串友好比较', () => {
  assert.equal(valueOf('2 > 1'), 'true');
  assert.equal(valueOf('2 < 1'), 'false');
  assert.equal(valueOf('5 >= 5'), 'true');
  assert.equal(valueOf('4 <= 3'), 'false');

  assert.equal(valueOf("5 == '5'"), 'true');
  assert.equal(valueOf("'5' != 5"), 'false');
  assert.equal(valueOf("'10' > '9'"), 'true', '两侧都是数字字符串时按数值比较');
  assert.equal(valueOf("'apple' < 'banana'"), 'true');
  assert.equal(valueOf("'abc' == 5"), 'false');

  assert.equal(valueOf('score >= 60', { score: '85' }), 'true');
  assert.equal(valueOf('score >= 60', { score: '59' }), 'false');
  assert.equal(valueOf('score == 60', { score: '60' }), 'true');

  assert.equal(valueOf('missing > 5'), 'false', '未定义变量按空串参与字符串比较');
  assert.equal(valueOf('missing >= 0'), 'false');
  assert.equal(valueOf("missing == ''"), 'true');
  assert.equal(valueOf('missing == 0'), 'false');
});

test('逻辑运算：短路求值并返回命中的操作数', () => {
  assert.equal(valueOf('true && false'), 'false');
  assert.equal(valueOf("'' || '默认'"), '默认');
  assert.equal(valueOf("'a' && 'b'"), 'b');
  assert.equal(valueOf("'yes' && 'ok'"), 'ok');
  assert.equal(valueOf("'a' || 1 / 0"), 'a', '|| 命中真值时不计算右侧');
  assert.equal(valueOf('false && 1 / 0'), 'false', '&& 命中假值时不计算右侧');
  assert.equal(valueOf("'' && 1 / 0"), '');
  assert.equal(valueOf("'0' || '兜底'"), '兜底');
  assert.equal(valueOf("'off' || '兜底'"), '兜底');
  assert.equal(valueOf("'no' || '兜底'"), '兜底');
  assert.equal(valueOf('0 || 0'), '0');
  assert.equal(valueOf('1 + 2 || 0'), '3');

  assert.equal(valueOf("!''"), 'true');
  assert.equal(valueOf("!'0'"), 'true');
  assert.equal(valueOf("!'false'"), 'true');
  assert.equal(valueOf('!0'), 'true');
  assert.equal(valueOf('!5'), 'false');
  assert.equal(valueOf("!!'abc'"), 'true');
});

test('三元表达式：嵌套与惰性分支', () => {
  assert.equal(valueOf("1 > 2 ? 'a' : 'b'"), 'b');
  assert.equal(valueOf("85 >= 90 ? 'A' : 85 >= 80 ? 'B' : 'C'"), 'B');
  assert.equal(valueOf("score >= 60 ? '及格' : '不及格'", { score: '60' }), '及格');
  assert.equal(valueOf("1 > 0 ? 2 > 1 ? 'yes' : 'no' : 'nope'"), 'yes');
  assert.equal(valueOf('true ? 1 : 1 / 0'), '1', '未命中的分支不应求值');
  assert.equal(valueOf('false ? 1 / 0 : 2'), '2');
  assert.equal(valueOf("'0' ? '真' : '假'"), '假');
});

test('内置函数：数学函数与边界校验', () => {
  assert.equal(valueOf('abs(-5)'), '5');
  assert.equal(valueOf("abs('-3.5')"), '3.5');
  assert.equal(valueOf('abs(0)'), '0');
  assert.equal(valueOf('round(3.14159, 2)'), '3.14');
  assert.equal(valueOf('round(1.23456, 3)'), '1.235');
  assert.equal(valueOf('round(7.8)'), '8');
  assert.equal(valueOf('floor(2.9)'), '2');
  assert.equal(valueOf('floor(-2.1)'), '-3');
  assert.equal(valueOf('ceil(2.1)'), '3');
  assert.equal(valueOf('ceil(-2.9)'), '-2');
  assert.equal(valueOf('sqrt(9)'), '3');
  assert.equal(valueOf('sqrt(0)'), '0');
  assert.equal(valueOf('sqrt(2)'), '1.414213562');
  assert.equal(valueOf('pow(2, 10)'), '1024');
  assert.equal(valueOf('min(3, 1, 2)'), '1');
  assert.equal(valueOf('max(3, 1, 2)'), '3');
  assert.equal(valueOf('min(-1, -5)'), '-5');
  assert.equal(valueOf('max(-1, -5)'), '-1');
  assert.equal(valueOf('min(abs(-4), 2)'), '2');
  assert.equal(valueOf('clamp(15, 0, 10)'), '10');
  assert.equal(valueOf('clamp(-3, 0, 10)'), '0');
  assert.equal(valueOf('clamp(5, 0, 10)'), '5');

  assert.ok(errorOf('sqrt(-1)').includes('负数不能开平方'));
  assert.ok(errorOf('abs(1, 2)').includes('需要 1 个参数'));
  assert.ok(errorOf('pow(2)').includes('需要 2 个参数'));
  assert.ok(errorOf('min()').includes('至少需要 1 个参数'));
  assert.ok(errorOf('clamp(1, 2)').includes('需要 3 个参数'));
});

test('内置函数：字符串、concat 与 if 惰性求值', () => {
  assert.equal(valueOf("len('你好abc')"), '5');
  assert.equal(valueOf('len(12345)'), '5');
  assert.equal(valueOf("upper('abc')"), 'ABC');
  assert.equal(valueOf("upper('中文abc')"), '中文ABC');
  assert.equal(valueOf("lower('ABC')"), 'abc');
  assert.equal(valueOf("concat('a', 1, true)"), 'a1true');
  assert.equal(valueOf("concat('总分：', 90)"), '总分：90');
  assert.equal(valueOf('concat()'), '');

  assert.equal(valueOf("if(1 > 0, 'yes', 'no')"), 'yes');
  assert.equal(valueOf("if('0', 'yes', 'no')"), 'no');
  assert.equal(valueOf("if('', 'yes', 'no')"), 'no');
  assert.equal(valueOf("if(false, 1 / 0, '安全')"), '安全', 'if 只计算命中的分支');
  assert.equal(valueOf("if(true, '命中', 1 / 0)"), '命中');

  assert.ok(errorOf('unknownFn(1)').includes('未知函数'));
  assert.ok(BUILTIN_FUNCTION_NAMES.includes('clamp'));
  assert.ok(BUILTIN_FUNCTION_NAMES.includes('concat'));
});

test('变量名：中文标识符、下划线与带点变量名', () => {
  const variables: Record<string, string> = {
    姓名: '张三',
    分数: '95',
    温度: '-3.5',
    城市: '北京',
    user_name: 'zhang',
    'user.score': '88',
  };

  assert.equal(valueOf('姓名', variables), '张三');
  assert.equal(valueOf('分数 + 5', variables), '100');
  assert.equal(valueOf("分数 >= 60 ? '及格' : '不及格'", variables), '及格');
  assert.equal(valueOf('user.score', variables), '88');
  assert.equal(valueOf('user.score + 2', variables), '90');
  assert.equal(valueOf('user_name', variables), 'zhang');
  assert.equal(valueOf('upper(user_name)', variables), 'ZHANG');
  assert.equal(valueOf('温度 + 1', variables), '-2.5');
  assert.equal(valueOf('abs(温度)', variables), '3.5');
  assert.equal(valueOf("城市 + '站'", variables), '北京站');
  assert.equal(valueOf("concat(城市, '欢迎', 姓名)", variables), '北京欢迎张三');
});

test('未定义变量：按空串处理，算术中按 0 处理', () => {
  const result = evaluateExpression('missing', EMPTY_CONTEXT);
  assert.equal(result.ok, true);
  assert.equal(result.value, '');
  assert.equal('number' in result, false);

  assert.equal(valueOf('missing + 5'), '5');
  assert.equal(valueOf('missing - 5'), '-5');
  assert.equal(valueOf('missing * 5'), '0');
  assert.equal(valueOf('missing / 5'), '0');
  assert.equal(valueOf("missing + '元'"), '元');
  assert.equal(valueOf("'前缀' + missing"), '前缀');
  assert.equal(valueOf("missing || '默认'"), '默认');
});

test('除零与取模零：返回中文错误而非 Infinity', () => {
  assert.deepEqual(evaluateExpression('1 / 0', EMPTY_CONTEXT), {
    ok: false,
    value: '',
    error: '除数不能为 0',
  });
  assert.equal(errorOf('1 / (2 - 2)'), '除数不能为 0');
  assert.equal(errorOf('10 / zero', { zero: '0' }), '除数不能为 0');
  assert.equal(errorOf('0 / 0'), '除数不能为 0');
  assert.equal(errorOf('5 % 0'), '除数不能为 0');
  assert.equal(errorOf('1 / 0.0'), '除数不能为 0');

  assert.equal(valueOf('1 / 2'), '0.5');
  assert.equal(valueOf('5 % 2'), '1');
  assert.equal(valueOf('10 / zero', { zero: '2' }), '5');
});

test('语法错误：返回 ok:false 与中文错误，不抛异常', () => {
  const cases: Array<[string, string]> = [
    ['', '表达式不能为空'],
    ['   ', '表达式不能为空'],
    ['1 +', '表达式不完整'],
    ['(1 + 2', '缺少右括号'],
    ['1 + * 2', '意外的符号'],
    ["'abc", '字符串未闭合'],
    ['1 ? 2', '缺少 ":"'],
    ['1 2', '多余内容'],
    ['1 @ 2', '意外的字符'],
    ['1 = 2', '意外的字符'],
    ['1 & 2', '意外的字符'],
    ['1 + (2 + 3))', '多余内容'],
    ['()', '意外的符号'],
    ['1.', '意外的字符'],
    ['1e309', '超出范围'],
  ];

  for (const [expression, keyword] of cases) {
    assert.doesNotThrow(() => evaluateExpression(expression, EMPTY_CONTEXT));
    const message = errorOf(expression);
    assert.ok(
      message.includes(keyword),
      `表达式「${expression}」的错误「${message}」应包含「${keyword}」`,
    );
  }
});

test('结果格式化：浮点尾差、有效位与整数无小数点', () => {
  assert.deepEqual(evaluateExpression('0.1 + 0.2', EMPTY_CONTEXT), {
    ok: true,
    value: '0.3',
    number: 0.3,
  });
  assert.equal(valueOf('0.3 - 0.1'), '0.2');
  assert.equal(valueOf('0.1 * 3'), '0.3');
  assert.equal(valueOf('0.7 + 0.1'), '0.8');
  assert.equal(valueOf('1 / 3'), '0.3333333333');
  assert.equal(valueOf('2 / 3'), '0.6666666667');
  assert.equal(valueOf('1.234567890123'), '1.23456789');
  assert.equal(valueOf('10 / 4'), '2.5');
  assert.equal(valueOf('4 / 2'), '2');
  assert.equal(valueOf('3.0'), '3');
  assert.equal(valueOf('0 * -1'), '0', '负零规范化为 0');
  assert.equal(valueOf('2 ^ 0.5'), '1.414213562');
});

test('数字字面量：科学计数法、前导小数点与指数符号', () => {
  assert.equal(valueOf('1e3 + 2'), '1002');
  assert.equal(valueOf('2.5e-1'), '0.25');
  assert.equal(valueOf('1E2'), '100');
  assert.equal(valueOf('1e+2'), '100');
  assert.equal(valueOf('.5 + .5'), '1');
  assert.equal(valueOf('1e-1 * 10'), '1');
  assert.equal(valueOf('1.5e2 / 3'), '50');
});

test('结果对象：数值附带 number，字符串与布尔不附带', () => {
  assert.deepEqual(evaluateExpression('1 + 2', EMPTY_CONTEXT), {
    ok: true,
    value: '3',
    number: 3,
  });
  const stringResult: ExpressionResult = evaluateExpression("'abc'", EMPTY_CONTEXT);
  assert.deepEqual(stringResult, { ok: true, value: 'abc' });
  assert.equal('number' in stringResult, false);
  const boolResult = evaluateExpression('2 > 1', EMPTY_CONTEXT);
  assert.deepEqual(boolResult, { ok: true, value: 'true' });
  assert.equal('number' in boolResult, false);
  assert.equal(valueOf('true'), 'true');
  assert.equal(valueOf('false'), 'false');
});

test('isTruthyValue：假值集合与真值判定', () => {
  for (const value of ['', '0', 'false', 'FALSE', 'off', 'OFF', 'no', 'null', 'undefined', ' 0 ', '0.0']) {
    assert.equal(isTruthyValue(value), false, `「${value}」应为假`);
  }
  for (const value of [' ', '   ']) {
    assert.equal(isTruthyValue(value), false, `空白字符串「${value}」应为假`);
  }
  for (const value of ['1', 'true', 'on', 'yes', 'abc', '1.5', '-1', '是']) {
    assert.equal(isTruthyValue(value), true, `「${value}」应为真`);
  }

  assert.equal(isTruthyValue(true), true);
  assert.equal(isTruthyValue(false), false);
  assert.equal(isTruthyValue(0), false);
  assert.equal(isTruthyValue(-0), false);
  assert.equal(isTruthyValue(Number.NaN), false);
  assert.equal(isTruthyValue(1), true);
  assert.equal(isTruthyValue(-1), true);
  assert.equal(isTruthyValue(0.5), true);
  assert.equal(isTruthyValue(Number.POSITIVE_INFINITY), true);
});

test('模板：纯文本快速路径直接返回原文', () => {
  const plain = '纯文本，单独出现的 } 或 }} 都保持原样';
  assert.equal(interpolateText(plain, { name: '张三' }), plain);
  assert.equal(interpolateText('100% 完成', {}), '100% 完成');
  assert.equal(interpolateText('', { name: '张三' }), '');
  assert.deepEqual(extractTemplateVariables('纯文本'), []);
  assert.equal(hasTemplateVariables('纯文本'), false);
});

test('模板：基础插值、带空格表达式与多占位符', () => {
  assert.equal(interpolateText('你好，{{ name }}！', { name: '张三' }), '你好，张三！');
  assert.equal(interpolateText('{{ a + b }}', { a: '3', b: '4' }), '7');
  assert.equal(interpolateText('{{a * b}}', { a: '6', b: '7' }), '42');
  assert.equal(interpolateText('{{ 1 + 2 }} 与 {{ upper(name) }}', { name: 'abc' }), '3 与 ABC');
  assert.equal(interpolateText('{{ 中文变量 }}', { 中文变量: '中文值' }), '中文值');
  assert.equal(interpolateText('{{name}}-{{name}}', { name: '李四' }), '李四-李四');
  assert.equal(interpolateText('没有空格{{name}}结尾', { name: '王五' }), '没有空格王五结尾');
  assert.equal(interpolateText('{{   }}', { name: '张三' }), '');
  assert.equal(interpolateText('{{ 1 > 0 ? "是" : "否" }}', {}), '是');
});

test('模板：管道默认值仅在变量未定义或为空字符串时生效', () => {
  assert.equal(interpolateText('{{ city | 北京 }}', {}), '北京');
  assert.equal(interpolateText('{{ city | 北京 }}', { city: '' }), '北京');
  assert.equal(interpolateText('{{ city | 北京 }}', { city: '上海' }), '上海');
  assert.equal(interpolateText('{{name|匿名用户}}', { name: '李四' }), '李四');
  assert.equal(interpolateText('{{name|匿名用户}}', {}), '匿名用户');
  assert.equal(interpolateText('{{ level |   普通用户   }}', {}), '普通用户', '默认文本两端去空白');
  assert.equal(interpolateText('{{ a | x | y }}', {}), 'x | y', '默认文本可继续包含管道符');
  assert.equal(interpolateText('{{ a | x | y }}', { a: 'z' }), 'z');
  assert.equal(interpolateText('{{ a | 0-100 }}', {}), '0-100', '默认文本按字面量处理');
  assert.equal(interpolateText('{{ user.city | 未知 }}', { 'user.city': '深圳' }), '深圳');
  assert.equal(interpolateText('{{ user.city | 未知 }}', {}), '未知');
  assert.equal(interpolateText('{{ 城市|杭州 }}', {}), '杭州');
});

test('模板：|| 逻辑或不会被误判为管道默认值', () => {
  assert.equal(interpolateText("{{ a || '兜底' }}", { a: '' }), '兜底');
  assert.equal(interpolateText("{{ a || '兜底' }}", { a: '值' }), '值');
  assert.equal(interpolateText('{{ a || b }}', { a: '', b: 'B' }), 'B');
  assert.equal(interpolateText('{{ a || b }}', { a: 'A', b: 'B' }), 'A');
});

test('模板：表达式失败回退空串、未闭合占位符原样保留', () => {
  assert.equal(interpolateText('值：{{ 1 / 0 }}。', {}), '值：。');
  assert.equal(interpolateText('{{ unknownFn(1) }}!', {}), '!');
  assert.equal(interpolateText('{{ 1 + }}', {}), '');
  assert.equal(interpolateText('A {{ 1 + 1', {}), 'A {{ 1 + 1');
  assert.equal(interpolateText('{{a}} 然后 {{ b', { a: 'X' }), 'X 然后 {{ b');
  assert.equal(interpolateText('前 {{ a }} 中 {{ b', { a: '1', b: '2' }), '前 1 中 {{ b');
});

test('模板：\\{{ 转义为字面量 {{ 且不参与求值与提取', () => {
  assert.equal(interpolateText('\\{{name}}', { name: '张三' }), '{{name}}');
  assert.equal(interpolateText('前 \\{{ a }} 后 {{ b }}', { a: 'A', b: 'B' }), '前 {{ a }} 后 B');
  assert.equal(interpolateText('\\{{', {}), '{{');
  assert.equal(interpolateText('\\{{ 1 + 2 }}', {}), '{{ 1 + 2 }}');
  assert.deepEqual(extractTemplateVariables('\\{{name}} {{real}}'), ['real']);
  assert.equal(hasTemplateVariables('\\{{name}}'), false);
});

test('模板：extractTemplateVariables 按顺序去重并排除函数名、关键字与字符串', () => {
  assert.deepEqual(
    extractTemplateVariables('你好 {{name}}，{{ age + 1 }}，{{ upper(city) }}，{{ name }}'),
    ['name', 'age', 'city'],
  );
  assert.deepEqual(extractTemplateVariables('{{ a + b * c }}'), ['a', 'b', 'c']);
  assert.deepEqual(extractTemplateVariables('{{ 1 + 2 }}'), []);
  assert.deepEqual(extractTemplateVariables('{{ true && false ? a : b }}'), ['a', 'b']);
  assert.deepEqual(extractTemplateVariables('{{ max(a, min(b, 3)) }}'), ['a', 'b']);
  assert.deepEqual(extractTemplateVariables('{{ "a.b" + b }}'), ['b']);
  assert.deepEqual(extractTemplateVariables('{{ a.b + c_d }}'), ['a.b', 'c_d']);
  assert.deepEqual(extractTemplateVariables('{{ 1e5 + a }}'), ['a']);
  assert.deepEqual(extractTemplateVariables('{{ a || b }}'), ['a', 'b']);
  assert.deepEqual(extractTemplateVariables('{{ if(flag, "yes", other) }}'), ['flag', 'other']);
  assert.deepEqual(extractTemplateVariables('{{ 姓名 + 年龄 }}'), ['姓名', '年龄']);
  assert.deepEqual(extractTemplateVariables('{{ a }} {{ b'), ['a']);
  assert.deepEqual(extractTemplateVariables('{{ 未知函数(a) }}'), ['a']);
});

test('模板：extractTemplateVariables 管道默认值只取变量，hasTemplateVariables 判定', () => {
  assert.deepEqual(extractTemplateVariables('{{ name | 默认 }}'), ['name']);
  assert.deepEqual(extractTemplateVariables('{{ user.name | 匿名 }}'), ['user.name']);
  assert.deepEqual(extractTemplateVariables("{{ a || 'x' }}"), ['a']);

  assert.equal(hasTemplateVariables('{{ name }}'), true);
  assert.equal(hasTemplateVariables('{{ name | 默认 }}'), true);
  assert.equal(hasTemplateVariables('{{ upper(city) }}'), true);
  assert.equal(hasTemplateVariables('{{ 1 + 2 }}'), false);
  assert.equal(hasTemplateVariables('{{ "a" }}'), false);
  assert.equal(hasTemplateVariables('{{ true }}'), false);
  assert.equal(hasTemplateVariables(''), false);
});
