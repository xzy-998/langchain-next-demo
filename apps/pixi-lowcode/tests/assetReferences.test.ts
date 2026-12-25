/**
 * 素材引用工具测试：覆盖条件分支递归、页面多处引用检测与清理逻辑。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  actionsReferenceAsset,
  cleanAssetReferencesInActions,
  interactionsReferenceAsset,
  pageReferencesAsset,
} from '@/shared/assetReferences';
import { createNode, createPage } from '@/shared/defaults';
import type { Action, Interaction } from '@/shared/types';

function makeInteraction(actions: Action[]): Interaction {
  return { id: 'act-1', event: 'click', actions, condition: null, enabled: true, label: '点击' } as unknown as Interaction;
}

test('动作引用检测会递归进入 branch 的 then 与 else', () => {
  const nested: Action[] = [
    {
      id: 'b1',
      type: 'branch',
      condition: { variable: 'v', operator: 'truthy', value: '' },
      then: [{ id: 'a1', type: 'playAudio', assetId: 'snd-1', loop: false, delayMs: 0 } as Action],
      else: [{ id: 'a2', type: 'playAudio', assetId: 'snd-2', loop: false, delayMs: 0 } as Action],
    } as Action,
  ];
  assert.equal(actionsReferenceAsset(nested, 'snd-1'), true);
  assert.equal(actionsReferenceAsset(nested, 'snd-2'), true);
  assert.equal(actionsReferenceAsset(nested, 'snd-3'), false);
  assert.equal(interactionsReferenceAsset([makeInteraction(nested)], 'snd-2'), true);
});

test('清理素材引用时移除目标播放音频并保留分支中其他动作', () => {
  const actions: Action[] = [
    { id: 'a1', type: 'playAudio', assetId: 'snd-1', loop: false, delayMs: 0 } as Action,
    {
      id: 'b1',
      type: 'branch',
      condition: { variable: 'v', operator: 'truthy', value: '' },
      then: [
        { id: 'a2', type: 'playAudio', assetId: 'snd-1', loop: true, delayMs: 100 } as Action,
        { id: 'a3', type: 'stopAudio', delayMs: 0 } as Action,
      ],
      else: [{ id: 'a4', type: 'playAudio', assetId: 'snd-2', loop: false, delayMs: 0 } as Action],
    } as Action,
  ];
  const cleaned = cleanAssetReferencesInActions(actions, 'snd-1');
  assert.equal(cleaned.length, 1);
  assert.equal(cleaned[0].type, 'branch');
  assert.equal((cleaned[0] as Extract<Action, { type: 'branch' }>).then.length, 1);
  assert.equal((cleaned[0] as Extract<Action, { type: 'branch' }>).then[0].type, 'stopAudio');
  assert.equal((cleaned[0] as Extract<Action, { type: 'branch' }>).else.length, 1);
  assert.equal(actionsReferenceAsset(cleaned, 'snd-1'), false);
  assert.equal(actionsReferenceAsset(cleaned, 'snd-2'), true);
  // 不修改原动作树
  assert.equal(actionsReferenceAsset(actions, 'snd-1'), true);
});

test('页面素材引用检测覆盖背景、旁白、图片与交互动作', () => {
  const page = createPage('测试页');
  page.nodes = [createNode('image', { assetId: 'img-1' })];
  page.interactions = [
    makeInteraction([
      {
        id: 'b1',
        type: 'branch',
        condition: { variable: 'v', operator: 'truthy', value: '' },
        then: [{ id: 'a1', type: 'playAudio', assetId: 'snd-1', loop: false, delayMs: 0 } as Action],
        else: [],
      } as Action,
    ]),
  ];
  assert.equal(pageReferencesAsset(page, 'img-1'), true);
  assert.equal(pageReferencesAsset(page, 'snd-1'), true);
  assert.equal(pageReferencesAsset(page, 'other'), false);

  page.narration = { assetId: 'snd-1', autoplay: false, loop: false } as never;
  assert.equal(pageReferencesAsset(page, 'snd-1'), true);
});
