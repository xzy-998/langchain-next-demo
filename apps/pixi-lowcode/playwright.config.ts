import { defineConfig } from '@playwright/test';

/**
 * Pixi 演示工坊端到端回归配置：
 * 使用本机 Chrome（channel: chrome）访问 127.0.0.1:33090 开发服务器；
 * webServer 以 e2e 模式启动开发服务器（关闭本地文件存储接口），每次运行独立启动，
 * 避免复用已开启文件存储的普通开发服务器导致用例数据串扰。
 */
export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:33090',
    channel: 'chrome',
    headless: true,
    viewport: { width: 1440, height: 900 },
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    launchOptions: {
      // --mute-audio：端到端运行时静音，避免测试过程中本机外放浏览器音频
      args: ['--ignore-gpu-blocklist', '--enable-webgl', '--autoplay-policy=no-user-gesture-required', '--mute-audio'],
    },
  },
  webServer: {
    command: 'npm run dev -- --mode e2e',
    url: 'http://127.0.0.1:33090',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
