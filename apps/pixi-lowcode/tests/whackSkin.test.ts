/**
 * 写实打地鼠皮肤校验测试：
 * 覆盖全部内置模板的打地鼠页——洞口图层与地鼠图层成对紧邻、同矩形且为 2:1 场景比例，
 * 地鼠图层保留点击交互与输出素材引用，旧版扁平地鼠按钮与旧洞口椭圆不残留，重复执行幂等。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROJECT_TEMPLATES } from '@/templates/index';
import { applyRealisticWhackSkin, WHACK_BURROW_ASSET_ID, WHACK_MOLE_ASSET_ID } from '@/templates/whackSkin';
import type { Action, GroupNode, Project, SceneNode } from '@/shared/types';

/** 旧版扁平洞口/土堆椭圆命名匹配（与皮肤实现保持一致） */
const OLD_MOUND_RE = /地鼠洞|沙鼠洞口|地洞|土堆|洞口|(?:^|[-_])(?:mound|burrow|hole)(?:[-_]|$)/i;

/** 递归展开分支动作 */
function flattenActions(actions: Action[], out: Action[] = []): Action[] {
  for (const action of actions) {
    out.push(action);
    if (action.type === 'branch') {
      flattenActions(action.then, out);
      flattenActions(action.else, out);
    }
  }
  return out;
}

interface FlatNode {
  node: SceneNode;
  siblings: SceneNode[];
  index: number;
}

/** 把页面节点树按兄弟数组展开，便于检查图层相邻关系 */
function flattenWithSiblings(nodes: SceneNode[], out: FlatNode[] = []): FlatNode[] {
  nodes.forEach((node, index) => {
    out.push({ node, siblings: nodes, index });
    if (node.type === 'group') flattenWithSiblings((node as GroupNode).children, out);
  });
  return out;
}

test('写实打地鼠皮肤：全部内置模板的洞口与地鼠图层成对同矩形，旧按钮与旧椭圆不残留', () => {
  let totalPages = 0;
  let totalMoles = 0;
  for (const meta of PROJECT_TEMPLATES) {
    const project: Project = meta.create();
    const assets = project.assets.map((asset) => asset.id);
    assert.ok(assets.includes(WHACK_BURROW_ASSET_ID), `${meta.id} 缺少洞口素材`);
    assert.ok(assets.includes(WHACK_MOLE_ASSET_ID), `${meta.id} 缺少地鼠素材`);
    let templateMoles = 0;
    for (const page of project.pages) {
      const flat = flattenWithSiblings(page.nodes);
      let pageMoles = 0;
      for (const { node } of flat) {
        // 旧洞口椭圆不应残留
        if (node.type === 'shape' && node.shape === 'ellipse') {
          assert.ok(!OLD_MOUND_RE.test(`${node.id} ${node.name}`), `${meta.id}/${page.id} 残留旧洞口椭圆 ${node.id}`);
        }
        // 旧地鼠按钮不应残留
        if (node.type === 'button') {
          const text = `${node.id} ${node.name} ${node.label}`;
          if (/地鼠|沙鼠|土拨鼠|鼹鼠/.test(text) && !/重新开始|提示|下一|开始|进入|继续|挑战|再玩|去敲|直达|核对|重置|提交|说明|规则|玩法|全部|完成|收起|关闭|音效|计时/.test(text)) {
            const actions = flattenActions(node.interactions.flatMap((it) => it.actions));
            const isMole = !actions.some((action) => action.type === 'gotoPage')
              && (actions.some((action) => action.type === 'branch') || actions.some((action) => (action.type === 'hide' || action.type === 'toggle') && action.nodeId === node.id));
            assert.ok(!isMole, `${meta.id}/${page.id} 残留地鼠按钮 ${node.id}`);
          }
        }
      }
      for (const { node, siblings, index } of flat) {
        if (node.type !== 'image' || node.assetId !== WHACK_MOLE_ASSET_ID) continue;
        pageMoles += 1;
        const burrow = siblings[index - 1];
        assert.ok(burrow && burrow.type === 'image' && burrow.assetId === WHACK_BURROW_ASSET_ID, `${meta.id}/${page.id} 地鼠 ${node.id} 前一个节点应为洞口图层`);
        assert.equal(burrow.x, node.x, `${meta.id}/${page.id} ${node.id} 洞口横向错位`);
        assert.equal(burrow.y, node.y, `${meta.id}/${page.id} ${node.id} 洞口纵向错位`);
        assert.equal(burrow.width, node.width, `${meta.id}/${page.id} ${node.id} 洞口宽度不一致`);
        assert.equal(burrow.height, node.height, `${meta.id}/${page.id} ${node.id} 洞口高度不一致`);
        assert.ok(Math.abs(node.width / node.height - 2) < 0.02, `${meta.id}/${page.id} ${node.id} 场景宽高比应为 2:1`);
        const hasClick = node.interactions.some((it) => it.event === 'click' && it.actions.length > 0);
        assert.ok(hasClick, `${meta.id}/${page.id} 地鼠 ${node.id} 缺少点击交互`);
        assert.ok(node.alt.length > 0, `${meta.id}/${page.id} 地鼠 ${node.id} 缺少替代文本`);
      }
      if (pageMoles > 0) totalPages += 1;
      templateMoles += pageMoles;
    }
    assert.ok(templateMoles > 0, `${meta.id} 未检测到写实地鼠图层`);
    totalMoles += templateMoles;
  }
  assert.equal(totalPages, 37, '打地鼠页数量应为 37');
  assert.equal(totalMoles, 322, '地鼠数量应为 322');
});

test('写实打地鼠皮肤：重复执行幂等，不新增节点与素材', () => {
  for (const meta of PROJECT_TEMPLATES) {
    const project = meta.create();
    const nodeCountBefore = project.pages.reduce((sum, page) => sum + flattenWithSiblings(page.nodes).length, 0);
    const assetCountBefore = project.assets.length;
    assert.equal(applyRealisticWhackSkin(project), 0, `${meta.id} 二次执行不应再替换页面`);
    const nodeCountAfter = project.pages.reduce((sum, page) => sum + flattenWithSiblings(page.nodes).length, 0);
    assert.equal(nodeCountAfter, nodeCountBefore, `${meta.id} 二次执行后节点数应保持不变`);
    assert.equal(project.assets.length, assetCountBefore, `${meta.id} 二次执行后素材数应保持不变`);
  }
});
