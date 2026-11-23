import assert from "node:assert/strict";
import { test } from "node:test";
import { createProxyEnvironment } from "./system-proxy.mjs";

// 未开启代理时不注入代理变量，模型接口保持正常直连。
test("Windows 未开启代理时保持直连", () => {
  assert.deepEqual(createProxyEnvironment("win32", {}, () => ""), {});
});

// 显式禁用代理时不读取系统配置，也不强制开启代理。
test("显式禁用代理时保持直连", () => {
  const environment = { NODE_USE_ENV_PROXY: "0" };
  assert.deepEqual(createProxyEnvironment("win32", environment, () => { throw new Error("不应读取代理配置"); }), environment);
});

// 非 Windows 平台不读取 Windows 注册表或修改现有环境变量。
test("非 Windows 平台保持现有代理环境不变", () => {
  const environment = { HTTP_PROXY: "http://existing-proxy:8080" };
  const result = createProxyEnvironment("linux", environment, () => {
    throw new Error("不应读取 Windows 注册表");
  });

  assert.deepEqual(result, environment);
});

// Windows 手动代理需同时供 HTTPS 请求使用，并让本地服务绕过代理。
test("Windows 单一代理地址用于 HTTP 与 HTTPS 并保留本地直连", () => {
  const result = createProxyEnvironment("win32", {}, () => "127.0.0.1:7890");

  assert.equal(result.NODE_USE_ENV_PROXY, "1");
  assert.equal(result.HTTP_PROXY, "http://127.0.0.1:7890/");
  assert.equal(result.HTTPS_PROXY, "http://127.0.0.1:7890/");
  assert.deepEqual(result.NO_PROXY.split(","), ["localhost", "127.0.0.1", "::1"]);
});

// 按协议映射时分别使用 HTTP 和 HTTPS 代理地址。
test("Windows 协议专用代理分别映射", () => {
  const result = createProxyEnvironment("win32", {}, () => "http=127.0.0.1:8080;https=127.0.0.1:8443");

  assert.equal(result.HTTP_PROXY, "http://127.0.0.1:8080/");
  assert.equal(result.HTTPS_PROXY, "http://127.0.0.1:8443/");
});

// 已有代理和旁路规则保持有效，新系统配置只补充缺失协议。
test("已有代理环境优先并合并本地旁路地址", () => {
  const environment = { HTTPS_PROXY: "http://existing-proxy:8443", NO_PROXY: "localhost,.internal" };
  const result = createProxyEnvironment("win32", environment, () => "http=127.0.0.1:8080;https=127.0.0.1:8443");

  assert.equal(result.HTTPS_PROXY, environment.HTTPS_PROXY);
  assert.equal(result.HTTP_PROXY, "http://127.0.0.1:8080/");
  assert.deepEqual(result.NO_PROXY.split(","), ["localhost", ".internal", "127.0.0.1", "::1"]);
});
