/**
 * 通用格式化工具：数字计数器、时间、文件大小、相对时间与文件名清洗。
 */

import type { CounterConfig } from './types';

/** 根据计数进度 0~1 计算文本计数器应显示的字符串 */
export function formatCounterValue(counter: CounterConfig, progress: number): string {
  const t = Math.max(0, Math.min(1, progress));
  const value = counter.from + (counter.to - counter.from) * t;
  const decimals = Math.max(0, Math.min(6, Math.floor(counter.decimals || 0)));
  let text = value.toFixed(decimals);
  if (counter.separator) {
    const negative = text.startsWith('-');
    if (negative) text = text.slice(1);
    const [integerPart, fractionPart] = text.split('.');
    const grouped = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    text = `${negative ? '-' : ''}${grouped}${fractionPart !== undefined ? `.${fractionPart}` : ''}`;
  }
  return `${counter.prefix ?? ''}${text}${counter.suffix ?? ''}`;
}

/** 把秒数格式化为 MM:SS（超过 60 分钟时显示 HH:MM:SS） */
export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  if (hours > 0) return `${String(hours).padStart(2, '0')}:${mm}:${ss}`;
  return `${mm}:${ss}`;
}

/** 把毫秒格式化为带一位小数的秒数，用于时间线读数 */
export function formatMs(ms: number): string {
  return `${(Math.max(0, ms) / 1000).toFixed(1)}s`;
}

/** 把字节数格式化为易读大小 */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

/** 把 ISO 时间格式化为相对当前时间的中文描述 */
export function formatRelativeTime(iso: string, now = Date.now()): string {
  const time = new Date(iso).getTime();
  if (!Number.isFinite(time)) return '时间未知';
  const diff = Math.max(0, now - time);
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (diff < minute) return '刚刚';
  if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`;
  if (diff < day) return `${Math.floor(diff / hour)} 小时前`;
  if (diff < day * 30) return `${Math.floor(diff / day)} 天前`;
  const date = new Date(time);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** 清洗文件名，去除 Windows 与 Unix 下的非法字符 */
export function safeFileName(name: string, fallback = '未命名演示'): string {
  const cleaned = String(name ?? '')
    .replace(/[\\/:*?"<>|\r\n\t]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/g, '');
  return cleaned || fallback;
}

/** 截断过长文本，用于图层列表与标签展示 */
export function truncateText(text: string, max = 18): string {
  const value = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1)}…`;
}
