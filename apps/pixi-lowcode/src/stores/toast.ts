/**
 * 全局轻提示：统一管理操作反馈、成功与错误消息的展示和自动关闭。
 */

import { defineStore } from 'pinia';
import { ref } from 'vue';

export type ToastKind = 'info' | 'success' | 'warn' | 'error';

export interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
}

export const useToastStore = defineStore('toast', () => {
  const items = ref<ToastItem[]>([]);
  let sequence = 0;

  /** 关闭一条提示 */
  function dismiss(id: number): void {
    items.value = items.value.filter((item) => item.id !== id);
  }

  /** 新增一条提示，duration 为 0 时需手动关闭 */
  function push(message: string, kind: ToastKind = 'info', duration = 2600): void {
    const id = (sequence += 1);
    items.value = [...items.value, { id, message, kind }];
    if (duration > 0) {
      window.setTimeout(() => dismiss(id), duration);
    }
  }

  /** 成功提示快捷方法 */
  function success(message: string): void {
    push(message, 'success');
  }

  /** 警告提示快捷方法 */
  function warn(message: string): void {
    push(message, 'warn');
  }

  /** 错误提示快捷方法 */
  function error(message: string): void {
    push(message, 'error', 3600);
  }

  return { items, push, dismiss, success, warn, error };
});
