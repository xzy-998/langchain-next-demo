// 应用内地址解析：统一指向入口 index.html，兼容开发服务器、静态部署与 Electron 打包后的 file:// 入口。

// 解析入口页面地址并附加查询字符串；在 file:// 下避免 './' 被解析成目录。
export function resolveAppUrl(search = ''): string {
  const base = new URL('index.html', window.location.href);
  if (base.protocol === 'http:' || base.protocol === 'https:') {
    const trimmed = base.pathname.replace(/\/index\.html$/, '/');
    base.pathname = trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
  }
  base.search = search;
  base.hash = '';
  return base.toString();
}

// 根据键值表拼接入口页面地址，空值参数自动忽略。
export function resolveAppQuery(query: Record<string, string | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, value);
  }
  const text = params.toString();
  return resolveAppUrl(text ? `?${text}` : '');
}
