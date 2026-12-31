import { defineConfig, devices } from '@playwright/test'

// 允许用 E2E_PORT 指定预览端口：多个 worktree 并行跑端到端测试时避免抢占同一端口
const port = process.env.E2E_PORT ?? '4399'
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './tests/e2e',
  reporter: 'list',
  use: {
    baseURL,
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
    command: `./node_modules/.bin/astro preview --host 127.0.0.1 --port ${port} --ignore-lock`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
