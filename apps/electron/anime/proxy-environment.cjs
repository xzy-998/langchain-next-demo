const { execFileSync } = require("node:child_process");

// 与 scripts/system-proxy.mjs 保持同一份代理构造逻辑（CJS 版，供打包版 Electron 入口使用）。
const internetSettingsKey = "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings";
const localProxyBypass = ["localhost", "127.0.0.1", "::1"];

// Windows 代理配置只读取当前用户的手动代理值，不执行 PAC 脚本。
function readWindowsProxySettings() {
  const enabled = readRegistryValue("ProxyEnable");
  if (!/^0x0*1$/i.test(enabled || "")) return "";
  return readRegistryValue("ProxyServer") || "";
}

// 读取指定注册表值；用户没有手动配置时返回空值并保留无代理启动方式。
function readRegistryValue(name) {
  try {
    const output = execFileSync("reg.exe", ["query", internetSettingsKey, "/v", name], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      windowsHide: true,
    });
    const match = output.match(new RegExp(`^\\s*${name}\\s+REG_\\w+\\s+(.+?)\\s*$`, "im"));
    return match?.[1].trim() || "";
  } catch {
    return "";
  }
}

// 将 Windows 的单一地址或按协议映射转换为 Node 支持的 HTTP 代理 URL。
function getProxyUrl(proxyServer, protocol) {
  const entries = proxyServer.split(";").map(entry => entry.trim()).filter(Boolean);
  const mappedEntry = entries.find(entry => entry.toLowerCase().startsWith(`${protocol}=`));
  const rawAddress = mappedEntry
    ? mappedEntry.slice(mappedEntry.indexOf("=") + 1).trim()
    : entries.length === 1 && !entries[0].includes("=") ? entries[0] : "";
  if (!rawAddress) return "";

  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(rawAddress) ? rawAddress : `http://${rawAddress}`);
    return ["http:", "https:"].includes(url.protocol) && url.hostname ? url.href : "";
  } catch {
    return "";
  }
}

// 为启动的 Node 子进程补齐系统代理，并确保应用内部地址始终直连。
function createProxyEnvironment(platform = process.platform, environment = process.env, readProxy = readWindowsProxySettings) {
  const result = { ...environment };
  if (platform !== "win32" || result.NODE_USE_ENV_PROXY === "0") return result;

  const systemProxy = readProxy();
  const httpProxy = result.HTTP_PROXY || result.http_proxy || getProxyUrl(systemProxy, "http");
  const httpsProxy = result.HTTPS_PROXY || result.https_proxy || getProxyUrl(systemProxy, "https");
  if (!httpProxy && !httpsProxy) return result;

  result.NODE_USE_ENV_PROXY = "1";
  if (!result.HTTP_PROXY && !result.http_proxy && httpProxy) result.HTTP_PROXY = httpProxy;
  if (!result.HTTPS_PROXY && !result.https_proxy && httpsProxy) result.HTTPS_PROXY = httpsProxy;

  const bypass = new Set([...String(result.NO_PROXY || "").split(","), ...String(result.no_proxy || "").split(",")]
    .map(host => host.trim()).filter(Boolean));
  for (const host of localProxyBypass) bypass.add(host);
  result.NO_PROXY = [...bypass].join(",");
  result.no_proxy = result.NO_PROXY;
  return result;
}

module.exports = { createProxyEnvironment };
