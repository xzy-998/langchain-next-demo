/**
 * 属性字段标签指令：根据同一字段内 .field-label 的可见文字为输入控件补充 aria-label，
 * 让读屏器在属性面板、弹窗等表单中都能读出发字号、颜色、对齐等字段名称。
 * 监听子树变化，动态出现或重排的字段也会自动补全。
 */

import type { Directive } from 'vue';

const CONTROL_SELECTOR = 'input:not([type="hidden"]), select, textarea, [role="radiogroup"]';
const OWNED_ATTR = 'data-field-label-owned';

interface FieldLabelState {
  observer: MutationObserver;
  scheduled: boolean;
}

const states = new WeakMap<HTMLElement, FieldLabelState>();

/** 规整标签文字，压缩连续空白并去掉多余冒号 */
function normalizeLabel(text: string | null | undefined): string {
  return String(text ?? '')
    .replace(/\s+/g, ' ')
    .replace(/[：:]\s*$/, '')
    .trim();
}

/** 读取字段名称：优先取 .field-label 内的首个 span，避免把计数、提示文案一起读入 */
function readLabelText(labelEl: HTMLElement): string {
  const primary = labelEl.querySelector<HTMLElement>('span');
  const text = normalizeLabel(primary ? primary.textContent : labelEl.textContent);
  if (text) return text;
  // 去掉行尾计数数字后仍为空时直接返回空串，由调用方跳过
  return '';
}

/** 为字段内缺失名称的控件写入 aria-label，已有名称或由组件自行提供的保持不变 */
function labelControlsIn(root: HTMLElement): void {
  const labels = root.querySelectorAll<HTMLElement>('.field-label');
  for (const labelEl of labels) {
    let field = labelEl.closest<HTMLElement>('.field');
    if (!field) {
      // 尺寸行等未包裹 .field 的独立字段：仅在父容器只含一个字段标签时采用，避免误标整块区域
      const parent = labelEl.parentElement;
      if (!parent || parent === root || parent.querySelectorAll('.field-label').length !== 1) continue;
      field = parent;
    }
    const fieldName = readLabelText(labelEl);
    if (!fieldName) continue;
    const controls = Array.from(field.querySelectorAll<HTMLElement>(CONTROL_SELECTOR)).filter((control) => {
      const owner = control.closest<HTMLElement>('.field');
      return !owner || owner === field;
    });
    const total = controls.length;
    let index = 0;
    for (const control of controls) {
      // 控件名称优先取所在子行的 .fill-label 等局部标签
      const rowLabel = control.closest<HTMLElement>('.fill-row, .property-row, .action-row');
      const localLabelEl = rowLabel?.querySelector<HTMLElement>('.fill-label, .property-label, .action-label');
      const localName = localLabelEl ? normalizeLabel(localLabelEl.textContent) : '';
      const baseName = localName || fieldName;
      const owned = control.getAttribute(OWNED_ATTR) === '1';
      const existing = control.getAttribute('aria-label');
      if (existing && !owned) continue;
      index += 1;
      const nextName = total > 1 && !localName ? `${baseName} ${index}` : baseName;
      if (existing !== nextName) control.setAttribute('aria-label', nextName);
      control.setAttribute(OWNED_ATTR, '1');
    }
  }
}

/** 执行一次补全并防止观察器回调期间递归调度 */
function runLabelPass(el: HTMLElement, state: FieldLabelState): void {
  state.scheduled = false;
  labelControlsIn(el);
}

export const vFieldLabels: Directive<HTMLElement> = {
  mounted(el) {
    const state: FieldLabelState = {
      observer: null as unknown as MutationObserver,
      scheduled: false,
    };
    // 合并同一轮 DOM 变化，避免逐条变更反复扫描
    const schedule = (): void => {
      if (state.scheduled) return;
      state.scheduled = true;
      queueMicrotask(() => {
        if (states.get(el) === state) runLabelPass(el, state);
      });
    };
    state.observer = new MutationObserver(schedule);
    state.observer.observe(el, { childList: true, subtree: true, characterData: true });
    states.set(el, state);
    runLabelPass(el, state);
  },
  updated(el) {
    const state = states.get(el);
    if (state) runLabelPass(el, state);
  },
  unmounted(el) {
    const state = states.get(el);
    if (state) state.observer.disconnect();
    states.delete(el);
  },
};
