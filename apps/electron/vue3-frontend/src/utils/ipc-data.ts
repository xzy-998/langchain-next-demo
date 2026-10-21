// 将 Vue 响应式数据转换为 Electron IPC 可克隆的普通数据。
export function toPlainIpcData<T>(value: T): T {
  if (value === undefined || value === null) return value;
  return JSON.parse(JSON.stringify(value)) as T;
}
