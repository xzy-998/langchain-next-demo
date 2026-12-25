/**
 * 弹窗焦点管理指令：挂载时记录触发元素并聚焦弹窗内首个可操作控件，
 * Tab / Shift+Tab 在弹窗内循环、阻止焦点逃逸到遮罩后的页面，卸载时恢复原焦点。
 * 多个弹窗叠加时仅最上层弹窗生效。
 */

import type { Directive } from 'vue';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

interface ModalFocusState {
  previous: HTMLElement | null;
  onKeyDown: (event: KeyboardEvent) => void;
  onFocusIn: (event: FocusEvent) => void;
}

/** 当前打开的弹窗栈，栈顶元素独占键盘与焦点拦截 */
const modalStack: HTMLElement[] = [];
const states = new WeakMap<HTMLElement, ModalFocusState>();

/** 收集弹窗内当前可见且可聚焦的控件 */
function focusableIn(root: HTMLElement): HTMLElement[] {
  const list = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return list.filter((el) => {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') return false;
    const style = window.getComputedStyle(el);
    return style.visibility !== 'hidden' && style.display !== 'none';
  });
}

/** 聚焦弹窗内首个可操作控件，没有时聚焦弹窗容器本身 */
function focusFirst(root: HTMLElement): void {
  const first = focusableIn(root)[0];
  if (first) {
    first.focus({ preventScroll: true });
    return;
  }
  const container = root.querySelector<HTMLElement>('[role="dialog"]') ?? root;
  if (!container.hasAttribute('tabindex')) container.setAttribute('tabindex', '-1');
  container.focus({ preventScroll: true });
}

export const vModalFocus: Directive<HTMLElement> = {
  mounted(el) {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (modalStack[modalStack.length - 1] !== el) return;
      if (event.key !== 'Tab') return;
      const list = focusableIn(el);
      if (list.length === 0) {
        event.preventDefault();
        focusFirst(el);
        return;
      }
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement;
      if (!el.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const onFocusIn = (event: FocusEvent): void => {
      if (modalStack[modalStack.length - 1] !== el) return;
      if (event.target instanceof Node && !el.contains(event.target)) focusFirst(el);
    };
    modalStack.push(el);
    el.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('focusin', onFocusIn, true);
    states.set(el, { previous, onKeyDown, onFocusIn });
    window.setTimeout(() => {
      if (modalStack[modalStack.length - 1] === el && !el.contains(document.activeElement)) focusFirst(el);
    }, 0);
  },
  unmounted(el) {
    const state = states.get(el);
    if (state) {
      el.removeEventListener('keydown', state.onKeyDown, true);
      document.removeEventListener('focusin', state.onFocusIn, true);
      states.delete(el);
    }
    const index = modalStack.lastIndexOf(el);
    if (index >= 0) modalStack.splice(index, 1);
    const previous = state?.previous;
    if (previous && previous.isConnected && modalStack.length === 0) previous.focus({ preventScroll: true });
    else if (modalStack.length > 0) {
      const top = modalStack[modalStack.length - 1];
      window.setTimeout(() => {
        if (!top.contains(document.activeElement)) focusFirst(top);
      }, 0);
    }
  },
};
