/**
 * 教师主持浮窗纯函数测试：名单解析、随机抽取与边界处理。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { parseStudentList, pickRandomStudent } from '../src/runtime/hostDock';

test('parseStudentList：按换行 / 逗号 / 顿号拆分，去空去重并截断到 16 字', () => {
  assert.deepEqual(parseStudentList('张三\n李四, 王五、赵六；张三'), ['张三', '李四', '王五', '赵六']);
  assert.deepEqual(parseStudentList('   ,, \n'), []);
  const longName = 'x'.repeat(30);
  assert.equal(parseStudentList(longName)[0].length, 16);
  const many = Array.from({ length: 80 }, (_, i) => `学生${i}`).join('\n');
  assert.equal(parseStudentList(many).length, 60);
});

test('pickRandomStudent：空名单返回 null，rng 可注入并夹紧到有效范围', () => {
  assert.equal(pickRandomStudent([]), null);
  assert.equal(pickRandomStudent(['A', 'B', 'C'], () => 0), 'A');
  assert.equal(pickRandomStudent(['A', 'B', 'C'], () => 0.999999), 'C');
  assert.equal(pickRandomStudent(['A', 'B'], () => 1), 'B');
  assert.equal(pickRandomStudent(['A', 'B'], () => -1), 'A');
});
