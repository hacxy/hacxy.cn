import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4399',
    trace: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    // --ignore-lock 让 preview 在前台运行：Agent 环境下 Astro 会自动后台化并脱离 Playwright 的进程树，
    // 导致测试结束后预览服务残留占用端口；端口避开常用默认 4321，防止与本地开发服务冲突。
    command: './node_modules/.bin/astro preview --host 127.0.0.1 --port 4399 --ignore-lock',
    url: 'http://127.0.0.1:4399',
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
