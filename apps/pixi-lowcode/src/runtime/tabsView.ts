/**
 * 标签页节点视图：支持顶部标签与左侧标签两种布局，点击标签切换内容卡片并带轻量淡入动效。
 */

import { Container, Graphics, Rectangle, Sprite, Text } from 'pixi.js';
import { ICONS } from '@/shared/icons';
import type { TabsNode } from '@/shared/types';
import { clearContainer, createText } from './draw';
import { createBlockShadow, createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

function attachIconSprite(
  ctx: SceneBuildContext,
  view: NodeView,
  name: string,
  color: string,
  pixelSize: number,
  sprite: Sprite,
): void {
  const tryApply = (texture: import('pixi.js').Texture): void => {
    sprite.texture = texture;
    sprite.width = pixelSize;
    sprite.height = pixelSize;
    sprite.visible = true;
  };
  const ready = ctx.textures.getIconTexture(name, color, 2, pixelSize * 2);
  if (ready) {
    tryApply(ready);
    return;
  }
  let active = true;
  const unsubscribe = ctx.textures.subscribe(() => {
    if (!active) return;
    const texture = ctx.textures.getIconTexture(name, color, 2, pixelSize * 2);
    if (texture) {
      active = false;
      unsubscribe();
      tryApply(texture);
      ctx.requestRender();
    }
  });
  const previous = view.dispose;
  view.dispose = () => {
    active = false;
    unsubscribe();
    previous?.();
  };
}

export function createTabsView(node: TabsNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const W = node.width;
  const H = node.height;
  const style = node.style;
  const layout = node.layout;
  const items = node.items.length > 0 ? node.items : [{ id: 'empty', label: '标签', title: '', body: '', icon: '' }];
  let activeIndex = Math.max(0, Math.min(items.length - 1, node.activeIndex || 0));

  const shadow = createBlockShadow(node, { radius: style.cardRadius });
  if (shadow) content.addChild(shadow);

  const cardLayer = new Container();
  const tabLayer = new Container();
  const contentLayer = new Container();
  content.addChild(cardLayer, tabLayer, contentLayer);

  const tabHeight = layout === 'top' ? 48 : 46;
  const tabGap = layout === 'top' ? 8 : 8;
  const padX = layout === 'top' ? 32 : 34;
  const padY = layout === 'top' ? 30 : 32;
  let cardX: number;
  let cardY: number;
  let cardW: number;
  let cardH: number;
  if (layout === 'top') {
    cardX = 0;
    cardY = tabHeight + 12;
    cardW = W;
    cardH = Math.max(40, H - cardY);
  } else {
    const sideWidth = Math.min(208, Math.max(140, W * 0.24));
    cardX = sideWidth + 16;
    cardY = 0;
    cardW = Math.max(40, W - cardX);
    cardH = H;
  }
  let contentBaseY = 0;
  let contentLeft = 0;

  const drawCard = (): void => {
    clearContainer(cardLayer);
    const card = new Graphics();
    card.roundRect(cardX, cardY, cardW, cardH, style.cardRadius);
    card.fill({ color: style.cardBg });
    card.stroke({ color: style.cardBorder, width: 1.5, alignment: 0.5 });
    cardLayer.addChild(card);
    contentLeft = cardX + padX;
    contentBaseY = cardY + padY;
  };
  drawCard();

  let tweenProgress = 1;

  const buildContent = (animate: boolean): void => {
    clearContainer(contentLayer);
    const item = items[activeIndex];
    const innerW = Math.max(40, cardW - padX * 2);
    let top = 0;
    let titleX = 0;
    const hasIcon = !!(item.icon && ICONS[item.icon]);
    if (hasIcon) {
      const badgeSize = 54;
      const badge = new Graphics();
      badge.roundRect(0, 0, badgeSize, badgeSize, 15);
      badge.fill({ color: style.accent, alpha: 0.12 });
      contentLayer.addChild(badge);
      const sprite = new Sprite();
      sprite.visible = false;
      sprite.position.set((badgeSize - 30) / 2, (badgeSize - 30) / 2);
      contentLayer.addChild(sprite);
      attachIconSprite(ctx, view, item.icon, style.accent, 30, sprite);
      titleX = badgeSize + 18;
      top = badgeSize;
    }
    const titleWidth = Math.max(60, innerW - titleX);
    if (item.title) {
      const title = createText(item.title, {
        color: style.titleColor,
        fontSize: style.titleSize,
        fontWeight: 700,
        wrap: true,
        wrapWidth: titleWidth,
        lineHeight: style.titleSize * 1.3,
        resolution: 2,
      });
      title.position.set(titleX, hasIcon ? 0 : 0);
      contentLayer.addChild(title);
      top = Math.max(top, title.y + title.height);
    }
    if (item.body) {
      const body = createText(item.body, {
        color: style.bodyColor,
        fontSize: style.fontSize,
        fontWeight: 400,
        wrap: true,
        wrapWidth: innerW,
        lineHeight: style.fontSize * 1.75,
        resolution: 2,
      });
      body.position.set(0, top + (top > 0 ? 18 : 0));
      contentLayer.addChild(body);
    }
    contentLayer.position.set(contentLeft, contentBaseY);
    if (animate) {
      tweenProgress = 0;
      contentLayer.alpha = 0;
      contentLayer.y = contentBaseY + 12;
    } else {
      tweenProgress = 1;
      contentLayer.alpha = 1;
      contentLayer.y = contentBaseY;
    }
  };

  const renderTabs = (): void => {
    clearContainer(tabLayer);
    let cursorX = 0;
    let cursorY = 0;
    items.forEach((item, index) => {
      const active = index === activeIndex;
      const label = createText(item.label || '标签', {
        color: active ? style.activeTabColor : style.tabColor,
        fontSize: style.tabSize,
        fontWeight: active ? 700 : 500,
        resolution: 2,
      });
      const padTabX = 18;
      const tabW = layout === 'left' ? Math.max(120, 160) : Math.max(72, label.width + padTabX * 2);
      const x = layout === 'left' ? 0 : cursorX;
      const y = layout === 'left' ? cursorY : 0;
      const tab = new Container();
      tab.position.set(x, y);
      const bg = new Graphics();
      bg.roundRect(0, 0, tabW, tabHeight, style.tabRadius);
      bg.fill({ color: active ? style.cardBg : style.tabBg });
      if (active) bg.stroke({ color: style.cardBorder, width: 1.5, alignment: 0.5 });
      tab.addChild(bg);
      if (active) {
        const accentBar = new Graphics();
        if (layout === 'left') {
          accentBar.roundRect(0, (tabHeight - 20) / 2, 4, 20, 2);
        } else {
          accentBar.roundRect(18, tabHeight - 5, tabW - 36, 3, 1.5);
        }
        accentBar.fill({ color: style.accent });
        tab.addChild(accentBar);
      }
      if (layout === 'left') {
        label.position.set(20, (tabHeight - label.height) / 2);
      } else {
        label.position.set((tabW - label.width) / 2, (tabHeight - label.height) / 2);
      }
      tab.addChild(label);
      if (!ctx.editorMode) {
        tab.eventMode = 'static';
        tab.cursor = 'pointer';
        tab.hitArea = new Rectangle(0, 0, tabW, tabHeight);
        tab.on('pointertap', (event) => {
          event.stopPropagation();
          if (index === activeIndex) return;
          activeIndex = index;
          renderTabs();
          buildContent(true);
          // 标签页切换属于揭晓类动作，派发 reveal 事件触发轻量反馈
          ctx.hooks?.dispatchEvent?.({ type: 'reveal', nodeId: node.id });
          // 至少切换过一次标签即视为本节点互动完成（探索完成度 / 门禁统计）
          ctx.hooks?.markActivityDone?.(node.id);
          ctx.hooks?.requestAccessibleRefresh?.();
          // 切换后内容层从透明开始淡入，唤醒可能已暂停的渲染循环推进过渡
          ctx.requestRender();
        });
      }
      tabLayer.addChild(tab);
      if (layout === 'top') cursorX += tabW + tabGap;
      else cursorY += tabHeight + tabGap;
    });
  };

  renderTabs();
  buildContent(false);

  /** 生成当前标签状态下的读屏文本，反映当前选中的标签内容 */
  view.accessibleText = (): string[] => {
    const texts: string[] = [];
    for (const item of items) {
      const label = item.label || item.title;
      if (label) texts.push(label);
    }
    const active = items[activeIndex];
    if (active) {
      if (active.title) texts.push(active.title);
      if (active.body) texts.push(active.body);
    }
    return texts;
  };

  view.tick = (dtMs: number) => {
    if (tweenProgress < 1) {
      tweenProgress = Math.min(1, tweenProgress + dtMs / 190);
      const eased = 1 - Math.pow(1 - tweenProgress, 3);
      contentLayer.alpha = eased;
      contentLayer.y = contentBaseY + 12 * (1 - eased);
    }
  };
  /** 切换内容后的淡入位移过渡期间需要逐帧更新 */
  view.isBusy = () => tweenProgress < 1;

  if (!ctx.editorMode) {
    view.onEnter = () => {
      activeIndex = Math.max(0, Math.min(items.length - 1, node.activeIndex || 0));
      renderTabs();
      buildContent(false);
    };
  }

  return view;
}
