import { expect, test, type Page } from '@playwright/test'

const BAR = '#loading-bar'

/** 在文档解析前截获新页面里进度条填充宽度的写入，用于判断是否从 0 重播 */
async function recordBarWidths(page: Page) {
  await page.addInitScript(() => {
    const samples: number[] = []
    ;(window as Window & { __barWidths?: number[] }).__barWidths = samples
    new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        const target = mutation.target
        if (!(target instanceof HTMLElement)) continue
        if (!target.classList.contains('loading-bar-fill')) continue
        const width = parseFloat(target.style.width)
        if (!Number.isNaN(width)) samples.push(width)
      }
    }).observe(document, { attributes: true, attributeFilter: ['style'], subtree: true })
  })
}

/** 让目标文档的响应延迟返回，模拟真实网络下「点了链接但新页面还没到」的窗口 */
async function delayDocument(page: Page, url: string, delayMs: number) {
  await page.route(url, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, delayMs))
    await route.continue()
  })
}

interface BarSample {
  t: number
  visible: boolean
  width: number
}

test.describe('顶部全局加载进度条', () => {
  test('点击站内链接后立即开始跑进度条，不等新页面解析', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator(BAR)).toBeHidden()

    await delayDocument(page, '**/about', 900)
    // 旧文档在响应返回前仍然存活：在页面内采样，并用跨文档保留的 window.name 带出来
    await page.evaluate(() => {
      const samples: BarSample[] = []
      const start = performance.now()
      setInterval(() => {
        const bar = document.querySelector<HTMLElement>('#loading-bar')
        const fill = document.querySelector<HTMLElement>('#loading-bar .loading-bar-fill')
        const style = bar ? getComputedStyle(bar) : null
        const visible = Boolean(
          bar && style && style.opacity !== '0' && style.visibility !== 'hidden',
        )
        samples.push({
          t: Math.round(performance.now() - start),
          visible,
          width: fill ? parseFloat(fill.style.width) : 0,
        })
        window.name = JSON.stringify(samples)
      }, 50)
      document.querySelector<HTMLAnchorElement>('nav a[href="/about"]')!.click()
    })
    await page.waitForURL('**/about')

    const raw = await page.evaluate(() => window.name)
    const samples = JSON.parse(raw) as BarSample[]
    const visibleDuringNavigation = samples.filter((s) => s.visible && s.width > 0)

    expect(visibleDuringNavigation.length).toBeGreaterThan(0)
    expect(samples[samples.length - 1].visible).toBe(true)
  })

  test('跳转完成后再点另一个链接，进度条可以再次启动', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator(BAR)).toBeHidden()

    await delayDocument(page, '**/about', 200)
    await page.evaluate(() => {
      document.querySelector<HTMLAnchorElement>('nav a[href="/about"]')!.click()
    })
    await page.waitForURL('**/about')
    await expect(page.locator(BAR)).toBeHidden()

    // 第二次跳转：同样在旧文档里采样，用 window.name 跨文档带出来
    await delayDocument(page, '**/posts', 900)
    await page.evaluate(() => {
      const samples: BarSample[] = []
      const start = performance.now()
      setInterval(() => {
        const bar = document.querySelector<HTMLElement>('#loading-bar')
        const fill = document.querySelector<HTMLElement>('#loading-bar .loading-bar-fill')
        const style = bar ? getComputedStyle(bar) : null
        const visible = Boolean(
          bar && style && style.opacity !== '0' && style.visibility !== 'hidden',
        )
        samples.push({
          t: Math.round(performance.now() - start),
          visible,
          width: fill ? parseFloat(fill.style.width) : 0,
        })
        window.name = JSON.stringify(samples)
      }, 50)
      document.querySelector<HTMLAnchorElement>('nav a[href="/posts"]')!.click()
    })
    await page.waitForURL('**/posts')

    const samples = JSON.parse(await page.evaluate(() => window.name)) as BarSample[]
    expect(samples.filter((s) => s.visible && s.width > 0).length).toBeGreaterThan(0)
  })

  test('新页面接手时进度条不从 0 重新开始', async ({ page }) => {
    await recordBarWidths(page)
    await page.goto('/')
    await expect(page.locator(BAR)).toBeHidden()

    await delayDocument(page, '**/about', 400)
    await page.evaluate(() => {
      document.querySelector<HTMLAnchorElement>('nav a[href="/about"]')!.click()
    })
    await page.waitForURL('**/about')
    await expect(page.locator(BAR)).toBeHidden()

    const widths = await page.evaluate(
      () => (window as Window & { __barWidths?: number[] }).__barWidths ?? [],
    )
    expect(widths.length).toBeGreaterThan(0)
    expect(widths[0]).toBeGreaterThan(40)
  })
})
