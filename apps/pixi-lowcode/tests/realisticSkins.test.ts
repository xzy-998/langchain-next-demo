/**
 * 写实皮肤单元测试：
 * 覆盖按钮写实皮肤（buttonSkin：三种材质底图与排版、skin 字段规范化）、
 * 翻牌写实皮肤（flipSkin：明暗页面材质判定、羊皮纸 / 皮革底图与极端尺寸排版）、
 * 顺序连点写实皮肤（clickSkin：三套模板连点页的三种结构模式替换、素材登记、交互保留与幂等）。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROJECT_TEMPLATES } from '@/templates/index';
import {
  applyRealisticClickSkin,
  CLICK_SKIN_GOLD_CHECK_ASSET,
  buildEnamelDoneSvg,
  buildGoldCheckSvg,
  buildLitPlaqueSvg,
  buildWalnutSvg,
} from '@/templates/clickSkin';
import { buildButtonSkinLayout, isButtonSkin } from '@/runtime/buttonSkin';
import { buildFlipSkinLayout, resolveFlipSkinKind } from '@/runtime/flipSkin';
import { createNode, createProject } from '@/shared/defaults';
import { normalizeNodes } from '@/shared/validation';
import type {
  Action,
  ButtonNode,
  FlipCardNode,
  FlipFace,
  GroupNode,
  ImageNode,
  Page,
  Project,
  SceneNode,
} from '@/shared/types';

/** 递归展开页面节点（含分组子节点） */
function flattenNodes(nodes: SceneNode[], out: SceneNode[] = []): SceneNode[] {
  for (const node of nodes) {
    out.push(node);
    if (node.type === 'group') flattenNodes((node as GroupNode).children, out);
  }
  return out;
}

/** 递归展开分支动作中的全部动作 */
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

/** 按需生成模板项目 */
function createTemplate(id: string): Project {
  const meta = PROJECT_TEMPLATES.find((m) => m.id === id);
  assert.ok(meta, `未找到模板 ${id}`);
  return meta.create();
}

function pageOf(project: Project, pageId: string): Page {
  const page = project.pages.find((p) => p.id === pageId);
  assert.ok(page, `未找到页面 ${pageId}`);
  return page;
}

function imageByAssetPrefix(nodes: SceneNode[], prefix: string): ImageNode[] {
  return flattenNodes(nodes).filter(
    (node): node is ImageNode => node.type === 'image' && node.assetId.startsWith(prefix),
  );
}

/** 估算文字测量桩：中文按 1 个字号宽、其余按 0.58 个字号宽，按折行宽度向上取整行数 */
const measureStub = (spec: { text: string; fontSize: number; lineHeight: number; wrapWidth: number; wrap: boolean }) => {
  let width = 0;
  for (const ch of spec.text) width += /[\u2e80-\u9fff\uff00-\uffef]/.test(ch) ? spec.fontSize : spec.fontSize * 0.58;
  const lines = spec.wrap ? Math.max(1, Math.ceil(width / Math.max(1, spec.wrapWidth))) : 1;
  return { width: spec.wrap ? Math.min(width, spec.wrapWidth) : width, height: lines * spec.lineHeight };
};

test('按钮写实皮肤：三种材质生成底图与排版参数，按钮 skin 规范化仅保留合法值', () => {
  assert.equal(isButtonSkin('enamel'), true);
  assert.equal(isButtonSkin('brass'), true);
  assert.equal(isButtonSkin('brass-outline'), true);
  assert.equal(isButtonSkin('wood'), false);
  assert.equal(isButtonSkin(undefined), false);

  // 象牙珐琅牌：有图标时生成左侧黄铜圆徽并把文字右移；无图标时整体居中
  const withIcon = buildButtonSkinLayout({
    kind: 'enamel',
    width: 480,
    height: 184,
    radius: 26,
    hasIcon: true,
    iconPosition: 'left',
    baseFontSize: 34,
    baseFontWeight: 700,
  });
  assert.ok(withIcon.svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(withIcon.svg.includes('id="enClip"'));
  assert.ok(withIcon.medallion, '珐琅牌有图标时应给出圆徽几何');
  assert.equal(withIcon.centered, false);
  assert.ok(withIcon.textLeft > withIcon.medallion!.r, '文字起点应位于圆徽右侧');
  assert.ok(withIcon.fontSize >= 34, '珐琅牌字号应随按钮高度放大');
  assert.ok(withIcon.textMaxWidth > 40);
  assert.ok(withIcon.iconSize > 0);
  const noIcon = buildButtonSkinLayout({
    kind: 'enamel',
    width: 300,
    height: 120,
    radius: 20,
    hasIcon: false,
    iconPosition: 'left',
    baseFontSize: 20,
    baseFontWeight: 700,
  });
  assert.equal(noIcon.medallion, null);
  assert.equal(noIcon.centered, true);
  assert.equal(noIcon.iconSize, 0);

  // 黄铜按键与深色铜边按键：均居中排布并带各自材质渐变
  const brass = buildButtonSkinLayout({
    kind: 'brass',
    width: 276,
    height: 56,
    radius: 12,
    hasIcon: true,
    iconPosition: 'left',
    baseFontSize: 16,
    baseFontWeight: 700,
  });
  assert.equal(brass.centered, true);
  assert.ok(brass.iconSize > 0);
  assert.ok(brass.svg.includes('url(#br)'));
  assert.ok(brass.textColor.startsWith('#'));
  const outline = buildButtonSkinLayout({
    kind: 'brass-outline',
    width: 300,
    height: 72,
    radius: 14,
    hasIcon: true,
    iconPosition: 'left',
    baseFontSize: 18,
    baseFontWeight: 600,
  });
  assert.equal(outline.centered, true);
  assert.ok(outline.svg.includes('url(#dusk)'));

  // 规范化：合法值保留、非法值丢弃、未设置时不新增 key
  const normalized = normalizeNodes([
    createNode('button', { id: 'b-brass', skin: 'brass' }),
    createNode('button', { id: 'b-bad', skin: 'wood' as never }),
    createNode('button', { id: 'b-plain' }),
  ]);
  const byId = (id: string) => normalized.find((node) => node.id === id) as ButtonNode;
  assert.equal(byId('b-brass').skin, 'brass');
  assert.equal(byId('b-bad').skin, undefined);
  assert.ok(!('skin' in byId('b-plain')), '未设置皮肤时规范化结果不应写入 skin 字段');
});

test('翻牌写实皮肤：浅色页用羊皮纸、深色页用皮革，极端尺寸下排版与底图保持有效', () => {
  const project = createProject('翻牌皮肤');
  const page = project.pages[0];
  const face: FlipFace = {
    title: '为什么叶片呈绿色？',
    body: '叶绿素吸收蓝紫光和红光，对绿光吸收最少；绿光被反射（透射）出来，所以叶片呈绿色。',
    background: '#FFFFFF',
    color: '#16211F',
    accent: '#1D5C54',
  };
  const back: FlipFace = { ...face, title: '答案解析', accent: '#F4B740' };
  assert.equal(resolveFlipSkinKind(page, face), 'parchment');
  page.background = { ...page.background, type: 'solid', color: '#12182b' };
  assert.equal(resolveFlipSkinKind(page, face), 'leather');

  const card = createNode('flipCard', {
    id: 'flip-test',
    width: 360,
    height: 220,
    front: face,
    back,
    hint: '点击翻面',
    titleSize: 26,
    bodySize: 17,
    radius: 22,
  }) as FlipCardNode;

  // 羊皮纸正面：浅色纸面渐变 + 兜底底色 + 提示牌文案与折行宽度
  const front = buildFlipSkinLayout({
    node: card,
    face,
    side: 'front',
    hintText: '点击翻面',
    kind: 'parchment',
    measure: measureStub,
  });
  assert.equal(front.kind, 'parchment');
  assert.ok(front.svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(front.svg.includes('#fffdf6'), '羊皮纸正面应使用浅色纸面渐变');
  assert.equal(front.fallbackColor, '#f6ebd3');
  assert.ok(front.title.wrapWidth > 0);
  assert.ok(front.title.fontSize >= 16);
  assert.ok(front.body.fontSize >= 10);
  assert.ok(front.hint && front.hint.text === '点击翻面');
  assert.ok(front.hint!.x > 0 && front.hint!.y > 0);

  // 皮革背面：深色皮革渐变 + 兜底底色，以及背面提示牌
  const backLayout = buildFlipSkinLayout({
    node: card,
    face: back,
    side: 'back',
    hintText: '点击翻面',
    kind: 'leather',
    measure: measureStub,
  });
  assert.equal(backLayout.kind, 'leather');
  assert.ok(backLayout.svg.includes('#2e5a4e'), '皮革背面应使用深色皮革渐变');
  assert.equal(backLayout.fallbackColor, '#1b4036');
  assert.ok(backLayout.hint && backLayout.hint.text === '点击翻面');

  // 极端尺寸：超宽、超扁、竖版与深色小卡都生成有效 SVG 与合理字号
  for (const [width, height] of [[1000, 172], [600, 150], [260, 520], [170, 200]] as const) {
    const sized = { ...card, width, height };
    const parchment = buildFlipSkinLayout({ node: sized, face, side: 'front', hintText: '点击翻面', kind: 'parchment', measure: measureStub });
    assert.ok(parchment.svg.startsWith('<svg') && parchment.svg.includes('</svg>'), `${width}×${height} 羊皮纸底图不完整`);
    assert.ok(parchment.title.wrapWidth > 0 && parchment.body.lineHeight >= 12);
    const leather = buildFlipSkinLayout({ node: sized, face: back, side: 'back', hintText: '点击翻面', kind: 'leather', measure: measureStub });
    assert.ok(leather.svg.startsWith('<svg') && leather.svg.includes('rotate(-12)'), `${width}×${height} 皮革背面底图缺少核对印章`);
    assert.ok(leather.hint && leather.hint.x >= 0 && leather.hint.y >= 0);
  }
});

test('顺序连点写实皮肤：三套模板的连点页替换为胡桃木材质并保留交互，素材已登记且重复执行幂等', () => {
  // 皮肤底图构造器均为自包含 SVG，供素材登记使用
  assert.ok(buildWalnutSvg({ width: 400, height: 160, radius: 18, rivets: true }).includes('url(#brassLine)'));
  assert.ok(buildGoldCheckSvg().includes('url(#goldBadge)'));
  assert.ok(buildLitPlaqueSvg(240, 56).includes('url(#litG)'));
  assert.ok(buildEnamelDoneSvg({ width: 480, height: 184, radius: 24, iconName: 'shield' }).includes('url(#doneG)'));

  // 全部内置模板扫描：只有三套模板的连点页命中写实皮肤，素材均已登记、节点 ID 唯一
  const skinnedPages: string[] = [];
  for (const meta of PROJECT_TEMPLATES) {
    const project = meta.create();
    const assetIds = new Set(project.assets.map((asset) => asset.id));
    for (const page of project.pages) {
      const images = imageByAssetPrefix(page.nodes, 'click-skin-');
      if (images.length === 0) continue;
      skinnedPages.push(`${meta.id}/${page.id}`);
      for (const image of images) {
        assert.ok(assetIds.has(image.assetId), `${meta.id}/${page.id} 引用了未登记的素材 ${image.assetId}`);
        assert.ok(image.alt.length > 0, `${meta.id}/${page.id} 素材图片 ${image.id} 缺少替代文本`);
      }
      const ids = flattenNodes(page.nodes).map((node) => node.id);
      assert.equal(new Set(ids).size, ids.length, `${meta.id}/${page.id} 节点 ID 重复`);
    }
  }
  assert.deepEqual(skinnedPages.sort(), [
    'component-gallery/gal-chain',
    'first-aid-cpr/fa-cprorder',
    'javascript-dom/js30-sequence',
  ]);

  // 模式 A（步骤牌覆盖）：急救 CPR 页
  {
    const project = createTemplate('first-aid-cpr');
    const page = pageOf(project, 'fa-cprorder');
    const nodeById = (id: string) => flattenNodes(page.nodes).find((node) => node.id === id);
    assert.ok(imageByAssetPrefix(page.nodes, 'click-skin-walnut-').length === 1, '急救页应有一块胡桃木控制台底板');
    for (let i = 1; i <= 4; i += 1) {
      const button = nodeById(`fa-co-btn-${i}`) as ButtonNode;
      assert.equal(button.type, 'button');
      assert.equal(button.skin, 'enamel', `fa-co-btn-${i} 应为珐琅步骤牌`);
      const click = button.interactions.find((it) => it.event === 'click');
      assert.ok(click && flattenActions(click.actions).some((action) => action.type === 'branch'), `fa-co-btn-${i} 应保留条件分支交互`);
      const done = nodeById(`fa-co-done-${i}`) as GroupNode;
      assert.equal(done.type, 'group');
      assert.equal(done.visible, false, `fa-co-done-${i} 初始应隐藏`);
      assert.equal(done.children.length, 3);
      const plate = done.children[0] as ImageNode;
      assert.equal(plate.type, 'image');
      assert.ok(plate.assetId.startsWith('click-skin-done-'), `fa-co-done-${i} 底板素材缺失`);
      const sub = done.children[2] as { type: string; text?: string };
      assert.equal(sub.type, 'text');
      assert.ok(sub.text?.includes('已锁定'), `fa-co-done-${i} 副标题应包含「已锁定」`);
    }
  }

  // 模式 B（卡片链）：组件奇境页
  {
    const project = createTemplate('component-gallery');
    const page = pageOf(project, 'gal-chain');
    const assetIds = new Set(project.assets.map((asset) => asset.id));
    assert.ok(assetIds.has(CLICK_SKIN_GOLD_CHECK_ASSET), '应登记共用金章对勾素材');
    assert.equal(imageByAssetPrefix(page.nodes, 'click-skin-card-').length, 5, '五张黑胡桃木步骤卡底图');
    assert.equal(imageByAssetPrefix(page.nodes, 'click-skin-lit-').length, 5, '五张已点亮珐琅牌底图');
    assert.equal(imageByAssetPrefix(page.nodes, 'click-skin-walnut-1680x182').length, 1, '底部胡桃木进度面板');
    assert.equal(imageByAssetPrefix(page.nodes, 'click-skin-walnut-1744x388').length, 1, '黑胡桃木控制台');
    for (let i = 1; i <= 5; i += 1) {
      const card = flattenNodes(page.nodes).find((node) => node.id === `gal-cn-card-${i}`) as GroupNode;
      assert.equal(card.type, 'group');
      const buttonIndex = card.children.findIndex((child) => child.id === `gal-cn-btn-${i}`);
      const checkIndex = card.children.findIndex((child) => child.id === `gal-cn-check-${i}`);
      assert.ok(buttonIndex >= 0 && checkIndex > buttonIndex, `gal-cn-check-${i} 应叠放在按钮之后（上方）`);
      const button = card.children[buttonIndex] as ButtonNode;
      assert.equal(button.skin, 'brass', `gal-cn-btn-${i} 应为黄铜按键`);
      const click = button.interactions.find((it) => it.event === 'click');
      assert.ok(click && flattenActions(click.actions).some((action) => action.type === 'branch'), `gal-cn-btn-${i} 应保留条件分支交互`);
      const check = card.children[checkIndex] as GroupNode;
      assert.equal(check.visible, false, `gal-cn-check-${i} 初始应隐藏`);
      assert.equal(check.children.length, 3);
      const label = check.children[1] as { type: string; text?: string };
      assert.equal(label.type, 'text');
      assert.ok(label.text?.includes('已点亮'));
    }
    const reset = flattenNodes(page.nodes).find((node) => node.id === 'gal-cn-reset') as ButtonNode;
    assert.equal(reset.type, 'button');
    assert.equal(reset.skin, 'brass-outline', '底部重置按钮应为深色铜边按键');
  }

  // 模式 C（徽章点亮）：JavaScript DOM 页
  {
    const project = createTemplate('javascript-dom');
    const page = pageOf(project, 'js30-sequence');
    const nodeById = (id: string) => flattenNodes(page.nodes).find((node) => node.id === id);
    assert.ok(imageByAssetPrefix(page.nodes, 'click-skin-walnut-904x356').length === 1, '应有一块胡桃木控制台');
    assert.ok(imageByAssetPrefix(page.nodes, 'click-skin-walnut-780x80').length === 1, '应有进度铭牌');
    for (let i = 1; i <= 4; i += 1) {
      const button = nodeById(`p16-btn-${i}`) as ButtonNode;
      assert.equal(button.type, 'button');
      assert.equal(button.skin, 'enamel', `p16-btn-${i} 应为珐琅步骤牌`);
      const click = button.interactions.find((it) => it.event === 'click');
      assert.ok(click && flattenActions(click.actions).some((action) => action.type === 'branch'), `p16-btn-${i} 应保留条件分支交互`);
      const badge = nodeById(`p16-badge-${i}`) as ImageNode;
      assert.equal(badge.type, 'image');
      assert.equal(badge.assetId, CLICK_SKIN_GOLD_CHECK_ASSET, `p16-badge-${i} 应替换为金章对勾素材`);
      assert.equal(badge.visible, false, `p16-badge-${i} 初始应隐藏`);
    }
  }

  // 幂等：生成后的项目再次执行皮肤不应再改动节点与素材
  for (const id of ['first-aid-cpr', 'component-gallery', 'javascript-dom']) {
    const project = createTemplate(id);
    const nodeCountBefore = project.pages.reduce((sum, page) => sum + flattenNodes(page.nodes).length, 0);
    const assetCountBefore = project.assets.length;
    assert.equal(applyRealisticClickSkin(project), 0, `${id} 二次执行不应再替换页面`);
    assert.equal(project.pages.reduce((sum, page) => sum + flattenNodes(page.nodes).length, 0), nodeCountBefore);
    assert.equal(project.assets.length, assetCountBefore);
  }
});
