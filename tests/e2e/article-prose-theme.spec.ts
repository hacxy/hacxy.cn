import { expect, test } from '@playwright/test'

import { DEFAULT_FIXTURE, SERIES_FIXTURE, gotoFixture } from './helpers'

test.describe('文章详情页正文主题', () => {
  test('目录轨由正文二 / 三级标题生成，链接都能对应到标题', async ({ page }) => {
    await gotoFixture(page, DEFAULT_FIXTURE)

    const toc = page.locator('.prose-toc')
    await expect(toc).toBeVisible()
    const links = toc.locator('a')
    await expect(links).toHaveCount(2)

    const targets = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLAnchorElement>('.prose-toc a')).map((link) => {
        const id = decodeURIComponent(link.hash.slice(1))
        const heading = document.getElementById(id)
        return { text: link.textContent?.trim(), id, headingText: heading?.textContent ?? null }
      }),
    )
    for (const target of targets) {
      expect(target.headingText, `目录链接 #${target.id} 找不到对应标题`).not.toBeNull()
      expect(target.headingText).toContain(target.text)
    }
  })

  test('目录轨滚动高亮当前小节，并随滚动更新', async ({ page }) => {
    await gotoFixture(page, DEFAULT_FIXTURE)

    const active = page.locator('.prose-toc a.is-active')
    await expect(active).toHaveCount(1)
    await expect(active).toHaveAttribute('aria-current', 'location')
    await expect(active).toHaveText('图片')

    await page.evaluate(() => {
      const link = document.querySelectorAll<HTMLAnchorElement>('.prose-toc a')[1]!
      document.getElementById(decodeURIComponent(link.hash.slice(1)))!.scrollIntoView()
    })
    await expect.poll(async () => (await active.textContent())?.trim()).toBe('代码')
  })

  test('窄屏下目录轨收起，改由吸顶目录条展示当前小节并可展开跳转', async ({ page }) => {
    await gotoFixture(page, DEFAULT_FIXTURE)
    const bar = page.locator('.prose-toc-bar')
    await expect(page.locator('.prose-toc')).toBeVisible()
    await expect(bar).toBeHidden()

    await page.setViewportSize({ width: 900, height: 720 })
    await expect(page.locator('.prose-toc')).toBeHidden()
    await expect(bar).toBeVisible()
    await expect(page.locator('.prose h2').first()).toBeVisible()

    const trigger = bar.locator('[data-toc-bar-trigger]')
    const panel = bar.locator('#prose-toc-bar-panel')
    const current = bar.locator('[data-prose-toc-current]')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(current).toHaveText('图片')

    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(panel).toBeVisible()
    await expect(panel.locator('a')).toHaveCount(2)

    // 点击目录项：收起面板并滚动到对应小节，当前小节文案与高亮同步更新
    await panel.locator('a').nth(1).click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(panel).toBeHidden()
    await expect.poll(async () => (await current.textContent())?.trim()).toBe('代码')
    await expect(bar.locator('.toc-bar-link.is-active')).toHaveText('代码')

    // Esc 收起面板并把焦点还给触发条
    await trigger.click()
    await expect(panel).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(panel).toBeHidden()
    await expect(trigger).toBeFocused()

    // 点击目录条外部收起
    await trigger.click()
    await expect(panel).toBeVisible()
    await page.locator('.site-header').click({ position: { x: 400, y: 10 } })
    await expect(panel).toBeHidden()

    await page.setViewportSize({ width: 1280, height: 720 })
    await expect(bar).toBeHidden()
    await expect(page.locator('.prose-toc')).toBeVisible()
  })

  test('系列布局的目录轨在 1200px 以下收起，以上与侧边栏并存', async ({ page }) => {
    await gotoFixture(page, SERIES_FIXTURE)
    await expect(page.locator('.prose-toc')).toBeVisible()
    await expect(page.locator('.series-sidebar')).toBeVisible()
    await expect(page.locator('.prose-toc-bar')).toBeHidden()

    await page.setViewportSize({ width: 1100, height: 720 })
    await expect(page.locator('.prose-toc')).toBeHidden()
    await expect(page.locator('.series-sidebar')).toBeVisible()
    await expect(page.locator('.prose-toc-bar')).toBeVisible()
  })

  test('标题带可复制的锚点链接，代码块标题栏显示语言', async ({ page }) => {
    await gotoFixture(page, DEFAULT_FIXTURE)

    const headings = page.locator('.prose h2')
    for (let index = 0; index < (await headings.count()); index += 1) {
      const heading = headings.nth(index)
      const id = await heading.getAttribute('id')
      const anchor = heading.locator('a.heading-anchor')
      await expect(anchor).toHaveAttribute('href', `#${id}`)
    }

    const blocks = page.locator('.prose .code-block')
    await expect(blocks).toHaveCount(2)
    await expect(blocks.nth(0)).toHaveAttribute('data-language', 'js')
    await expect(blocks.nth(1)).toHaveAttribute('data-language', 'text')
    const label = await blocks
      .nth(0)
      .evaluate((block) => getComputedStyle(block, '::before').content)
    expect(label).toBe('"js"')
  })

  test('其他页面不渲染目录轨、目录条与标题锚点', async ({ page }) => {
    for (const path of ['/posts', '/tags', '/about']) {
      await page.goto(path)
      await expect(page.locator('.prose-toc')).toHaveCount(0)
      await expect(page.locator('.prose-toc-bar')).toHaveCount(0)
      await expect(page.locator('.heading-anchor')).toHaveCount(0)
    }
  })
})
