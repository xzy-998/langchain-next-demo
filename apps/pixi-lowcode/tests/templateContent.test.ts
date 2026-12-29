/**
 * 内置模板内容差异化测试：
 * 锁定全部计分题的专属三级提示与解析覆盖、通用提示模板不再回流、
 * 跨模板重复的玩法脚手架句子已按模板改写、页名与简介不再互相撞车。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROJECT_TEMPLATES, PROJECT_TEMPLATE_METAS } from '../src/templates/index';
import { autoQuizHints } from '../src/templates/helpers';
import type { GroupNode, SceneNode } from '../src/shared/types';

function flatten(nodes: SceneNode[], out: SceneNode[] = []): SceneNode[] {
  for (const node of nodes) {
    out.push(node);
    if (node.type === 'group') flatten((node as GroupNode).children, out);
  }
  return out;
}

const QUESTION_TYPES = new Set(['quizChoice', 'fillBlank', 'sortable', 'matching']);

/** 改写前在多套模板中逐字重复的玩法脚手架句子（已按模板主题重写） */
const RETIRED_SCAFFOLD_SENTENCES = [
  '配对全部正确',
  '打地鼠算术',
  '答案是几，就敲几只地鼠',
  '单击开关课堂提示音，双击播放答对反馈音',
  '课堂小结 · TAKEAWAYS',
  '本关任务 · 三件小事',
  '按住按钮可看到缩放反馈',
  '5 组全部配对正确',
  '结果是几，就敲几只地鼠',
  '玩法闯关 · WHACK-A-MOLE',
  '全部配对正确',
  '点「重新开始」再来一次',
  '学习目标 · LEARNING GOALS',
  '60 秒限时挑战',
  '随堂检测 · QUICK CHECK',
  '第 1 关 · 打地鼠算术',
  '5 只地鼠全部敲中',
  '敲中 6 只地鼠',
  '顺序完全正确',
  '记忆翻牌 · FLIP & RECALL',
  '已收起提示卡片，点击按钮或按数字键 1 继续学习',
  '继续敲，别敲多了',
  '达标！通关成功，太棒了',
];

/** 通用提示模板原句：任何计分题都不应再原样命中 */
const GENERIC_HINT_SENTENCES = [
  '再读一遍题干，圈出关键词与限定条件。',
  '逐项排除与题意不符的选项，再比较剩下的选项。',
  '回到课本对应知识点，核对每个选项的表述。',
  '先读题干，找出空格前后的关键词，回忆课本里的对应概念。',
  '先找最有把握的一对，再逐个排除。',
  '想一想每个概念的核心特征或关键词，再与另一侧匹配。',
  '先找出第一步应该做什么，再按时间或逻辑顺序排列。',
  '注意相邻两步之间的因果与先后衔接，排好后通读一遍。',
];

/** 收集项目页面节点中会被展示或朗读的文本 */
function collectTexts(project: ReturnType<(typeof PROJECT_TEMPLATES)[number]['create']>): string[] {
  const texts: string[] = [];
  for (const page of project.pages) {
    for (const node of flatten(page.nodes) as Array<SceneNode & Record<string, unknown>>) {
      if (node.type === 'text' && typeof node.text === 'string') texts.push(node.text);
      for (const key of ['question', 'correctText', 'wrongText', 'explanation']) {
        const value = node[key];
        if (typeof value === 'string' && value) texts.push(value);
      }
    }
  }
  return texts;
}

function splitSentences(text: string): string[] {
  return text
    .split(/[。！？!?；;\n]/)
    .map((item) => item.replace(/\s+/g, ' ').trim())
    .filter((item) => item.length >= 5 && !/^[\d\s/]+$/.test(item));
}

test('全部计分题均有专属三级提示与解析，通用提示模板不再回流', () => {
  let scored = 0;
  let totalHints = 0;
  const hintsSeen = new Map<string, number>();
  for (const meta of PROJECT_TEMPLATES) {
    const project = meta.create();
    for (const page of project.pages) {
      for (const node of flatten(page.nodes) as Array<SceneNode & Record<string, unknown>>) {
        if (!QUESTION_TYPES.has(node.type)) continue;
        const behavior = node.behavior as { scored?: boolean; hints?: string[] } | undefined;
        if (!behavior?.scored) continue;
        scored += 1;
        const where = `${meta.id}/${page.id}/${node.id}`;
        const hints = behavior.hints ?? [];
        assert.equal(hints.length, 3, `${where} 应配置 3 条提示`);
        for (const hint of hints) {
          assert.ok(hint.length >= 1 && hint.length <= 60, `${where} 提示长度越界：${hint}`);
          assert.equal(GENERIC_HINT_SENTENCES.includes(hint), false, `${where} 仍在使用通用提示：${hint}`);
          totalHints += 1;
          hintsSeen.set(hint, (hintsSeen.get(hint) ?? 0) + 1);
        }
        const auto = autoQuizHints(node as never);
        assert.notDeepEqual(hints, auto, `${where} 仍与自动通用提示完全一致`);
        const explanation = (node.explanation as string | undefined) ?? '';
        assert.ok(explanation.trim().length >= 6, `${where} 缺少题目解析`);
        assert.ok(explanation.length <= 2000, `${where} 解析超过 2000 字`);
      }
    }
  }
  assert.equal(scored, 501, '全部内置模板应共有 501 道计分题');
  assert.ok(totalHints >= scored * 3, '每道计分题应有 3 条提示');
  const duplicateHints = [...hintsSeen.values()].filter((count) => count > 1).length;
  assert.ok(duplicateHints <= 5, `跨题完全相同的提示过多：${duplicateHints} 条`);
  assert.ok(hintsSeen.size / totalHints > 0.99, '提示去重率应高于 99%');
});

test('跨模板重复的玩法脚手架句子已按模板改写，不再由多套模板共用', () => {
  const sentenceTemplates = new Map<string, Set<string>>();
  for (const meta of PROJECT_TEMPLATES) {
    const project = meta.create();
    for (const text of collectTexts(project)) {
      for (const sentence of splitSentences(text)) {
        const set = sentenceTemplates.get(sentence) ?? new Set<string>();
        set.add(meta.id);
        sentenceTemplates.set(sentence, set);
      }
    }
  }
  const stillShared = RETIRED_SCAFFOLD_SENTENCES.filter((sentence) => (sentenceTemplates.get(sentence)?.size ?? 0) > 1);
  assert.deepEqual(stillShared, [], `以下脚手架句子仍在多套模板中重复：${stillShared.join(' / ')}`);
  for (const sentence of RETIRED_SCAFFOLD_SENTENCES) {
    assert.ok((sentenceTemplates.get(sentence)?.size ?? 0) <= 1, `「${sentence}」仍出现在多套模板中`);
  }
});

test('模板页名与首页简介不再跨模板撞车', () => {
  const pageNameOwners = new Map<string, Set<string>>();
  const descriptions = new Set<string>();
  for (const meta of PROJECT_TEMPLATES) {
    const project = meta.create();
    const own = new Set<string>();
    for (const page of project.pages) {
      assert.ok(page.name.trim().length > 0, `${meta.id}/${page.id} 页名为空`);
      assert.equal(own.has(page.name), false, `${meta.id} 页名重复：${page.name}`);
      own.add(page.name);
      const owners = pageNameOwners.get(page.name) ?? new Set<string>();
      owners.add(meta.id);
      pageNameOwners.set(page.name, owners);
    }
    assert.ok(descriptions.add(meta.description), `${meta.id} 简介与其它模板完全重复`);
    assert.ok(meta.description.length >= 70 && meta.description.length <= 170, `${meta.id} 简介长度 ${meta.description.length} 越界`);
    assert.equal(meta.description.includes('\n'), false, `${meta.id} 简介不应换行`);
  }
  const sharedPages = [...pageNameOwners.entries()].filter(([, owners]) => owners.size > 1);
  assert.deepEqual(sharedPages.map(([name]) => name), [], '仍有多套模板使用相同页名');
  assert.equal(descriptions.size, PROJECT_TEMPLATE_METAS.length);
});
