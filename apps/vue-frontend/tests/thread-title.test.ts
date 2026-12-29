import assert from 'node:assert/strict';
import {
  THREAD_TITLE_MAX_LENGTH,
  buildThreadTitlePrompt,
  clipThreadTitle,
  deriveThreadTitle,
  normalizeGeneratedTitle,
} from '../src/lib/thread-title.ts';

// 标题长度限制：超过上限按字符截断并保留省略号，总长度不超过上限。
assert.equal(THREAD_TITLE_MAX_LENGTH, 16);
assert.equal(clipThreadTitle('  修复登录并补充测试  '), '修复登录并补充测试');
assert.equal(clipThreadTitle(''), '');
assert.equal(clipThreadTitle('分析各个分支的代码作用与优化点，给出改造方案'), '分析各个分支的代码作用与优化点…');
assert.equal(Array.from(clipThreadTitle('分析各个分支的代码作用与优化点，给出改造方案')).length, 16);
assert.equal(clipThreadTitle('一二三四五六七八九十', 6), '一二三四五…');
assert.equal(clipThreadTitle('𠮷野家𠮷野家𠮷野家', 4), '𠮷野家…');

// 本地兜底摘要：去掉寒暄和指令前缀，优先取第一个完整短句作为任务概括。
assert.equal(deriveThreadTitle('告诉我每个分支的代码作用，及其有没有可优化代码，给我份方案'), '每个分支的代码作用');
assert.equal(deriveThreadTitle('同时检查 C 盘和 D 盘的占用，列出各自可清理项，分别告诉我，具体可删除项'), '同时检查 C 盘和 D 盘的占用');
assert.equal(deriveThreadTitle('在你内部浏览器运行代码，我看看效果'), '在你内部浏览器运行代码');
assert.equal(deriveThreadTitle('请帮我检查登录页面的样式问题并修复。'), '检查登录页面的样式问题并修复');
assert.equal(deriveThreadTitle('看一下 构建产物里为什么多了一个大文件'), '构建产物里为什么多了一个大文件');
assert.equal(deriveThreadTitle('', '上传的截图.png'), '上传的截图.png');
assert.equal(deriveThreadTitle('```ts\nconst a = 1;\n```'), '');
assert.equal(deriveThreadTitle('[说明文档](https://example.com) 写得很清楚'), '说明文档 写得很清楚');
assert.equal(deriveThreadTitle('你好'), '你好');

// 模型输出清洗：去掉代码围栏、标签前缀、包裹符号与句末标点，并限制长度。
assert.equal(normalizeGeneratedTitle('修复登录并补充测试'), '修复登录并补充测试');
assert.equal(normalizeGeneratedTitle('「会话标题」：修复登录并补充测试！'), '修复登录并补充测试');
assert.equal(normalizeGeneratedTitle('```\n分析各分支代码作用与优化点\n```'), '分析各分支代码作用与优化点');
assert.equal(normalizeGeneratedTitle('Title: 排查页面加载缓慢'), '排查页面加载缓慢');
assert.equal(normalizeGeneratedTitle('"修复任务面板内容截断问题"'), '修复任务面板内容截断问题');
assert.equal(normalizeGeneratedTitle('   \n  '), '');
assert.equal(normalizeGeneratedTitle('「分析各个分支的代码作用并给出可落地的优化改造方案」'), '分析各个分支的代码作用并给出可…');

// 摘要提示词包含长度限制与用户任务原文。
const prompt = buildThreadTitlePrompt('帮我检查构建脚本');
assert.ok(prompt.includes('16'));
assert.ok(prompt.includes('帮我检查构建脚本'));

console.log('thread-title.test.ts passed（标题截断、本地摘要、模型输出清洗与提示词）');
