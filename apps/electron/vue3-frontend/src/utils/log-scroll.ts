// 将构建日志容器定位到当前内容的最底部。
export function scrollLogToBottom(element: Pick<HTMLElement, "scrollTop" | "scrollHeight"> | null): void {
  if (!element) return;
  element.scrollTop = element.scrollHeight;
}
