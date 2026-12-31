import { expect, test, type Page } from '@playwright/test'

const DEFAULT_FIXTURE = '/posts/fixtures'
const SERIES_FIXTURE = '/posts/fixtures/article-detail'
const WIDE_IMAGE = '/images/fixtures/wide.png'
const SMALL_IMAGE = '/images/fixtures/small.png'
const LINKED_IMAGE = '/images/fixtures/linked.png'

const PROSE_IMAGES_LOADED = () => {
  const images = Array.from(document.querySelectorAll<HTMLImageElement>('.prose img'))
  return images.length > 0 && images.every((image) => image.complete && image.naturalWidth > 0)
}

async function gotoFixture(page: Page, path = DEFAULT_FIXTURE) {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto(path)
  await page.waitForFunction(PROSE_IMAGES_LOADED)
}

test.describe('文章详情页正文图片预览蒙层', () => {
  test.beforeEach(async ({ page }) => {
    await gotoFixture(page)
  })

  test('点击非链接正文图片打开蒙层，1x 适应视口完整展示且不显示 alt 文案', async ({ page }) => {
    const trigger = page.locator(`.prose img[src="${WIDE_IMAGE}"]`)
    await trigger.click()

    const lightbox = page.locator('.pswp')
    await expect(lightbox).toBeVisible()
    await expect(lightbox.locator('img.pswp__img')).toBeVisible()

    const metrics = await page.evaluate(() => {
      const root = document.querySelector<HTMLElement>('.pswp')
      const image = root?.querySelector<HTMLImageElement>('img.pswp__img')
      if (!root || !image) {
        throw new Error('未找到预览蒙层或预览图片')
      }
      const rect = image.getBoundingClientRect()
      return {
        viewport: { width: window.innerWidth, height: window.innerHeight },
        rect: {
          left: rect.left,
          top: rect.top,
          right: rect.right,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height,
        },
        naturalWidth: image.naturalWidth,
        naturalHeight: image.naturalHeight,
        alt: image.alt,
        visibleText: root.textContent ?? '',
      }
    })

    expect(metrics.naturalWidth).toBe(1600)
    expect(metrics.naturalHeight).toBe(800)
    expect(metrics.rect.left).toBeGreaterThanOrEqual(0)
    expect(metrics.rect.top).toBeGreaterThanOrEqual(0)
    expect(metrics.rect.right).toBeLessThanOrEqual(metrics.viewport.width)
    expect(metrics.rect.bottom).toBeLessThanOrEqual(metrics.viewport.height)
    expect(metrics.rect.width).toBeLessThanOrEqual(metrics.naturalWidth)
    expect(metrics.rect.height).toBeLessThanOrEqual(metrics.naturalHeight)
    expect(metrics.rect.width / metrics.rect.height).toBeCloseTo(
      metrics.naturalWidth / metrics.naturalHeight,
      2,
    )
    expect(metrics.alt).toBe('宽幅大图')
    expect(metrics.visibleText).not.toContain('宽幅大图')

    const controls = lightbox.locator('button')
    expect(await controls.count()).toBeGreaterThan(0)
    for (const control of await controls.all()) {
      expect(await control.getAttribute('aria-label')).toBeTruthy()
    }
    await expect(lightbox.getByRole('button', { name: '关闭预览' })).toBeVisible()
  })

  test('点击被链接包裹的图片仍按链接跳转，不打开预览', async ({ page }) => {
    await page.route('https://example.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'text/html', body: '<h1>外部链接</h1>' }),
    )
    const linkedImage = page.locator(`.prose a img[src="${LINKED_IMAGE}"]`)
    await expect(linkedImage).not.toHaveAttribute('data-image-preview', 'true')

    await linkedImage.click()

    await expect(page).toHaveURL('https://example.com/')
    await expect(page.locator('.pswp')).toHaveCount(0)
  })

  test('右上角 × 关闭预览，关闭后焦点还原到触发图片', async ({ page }) => {
    const trigger = page.locator(`.prose img[src="${WIDE_IMAGE}"]`)
    await trigger.click()
    const lightbox = page.locator('.pswp')
    await expect(lightbox).toBeVisible()

    await expect
      .poll(() => page.evaluate(() => Boolean(document.activeElement?.closest('.pswp'))))
      .toBe(true)

    await lightbox.getByRole('button', { name: '关闭预览' }).click()
    await expect(lightbox).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('点击蒙层背景关闭预览，关闭后焦点还原到触发图片', async ({ page }) => {
    const trigger = page.locator(`.prose img[src="${WIDE_IMAGE}"]`)
    await trigger.click()
    const lightbox = page.locator('.pswp')
    await expect(lightbox).toBeVisible()

    // 点击图片之外的蒙层区域（视口左边缘中部）
    await lightbox.click({ position: { x: 5, y: 360 } })
    await expect(lightbox).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('按 Esc 关闭预览，关闭后焦点还原到触发图片', async ({ page }) => {
    const trigger = page.locator(`.prose img[src="${WIDE_IMAGE}"]`)
    await trigger.click()
    const lightbox = page.locator('.pswp')
    await expect(lightbox).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(lightbox).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('系列布局文章详情页同样支持图片预览', async ({ page }) => {
    await gotoFixture(page, SERIES_FIXTURE)
    const trigger = page.locator(`.prose img[src="${WIDE_IMAGE}"]`)
    await trigger.click()
    await expect(page.locator('.pswp')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('.pswp')).toHaveCount(0)
  })

  test('图片尚未加载完成时等待加载后再打开预览', async ({ page }) => {
    let release: (() => void) | undefined
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    await page.route('**/images/fixtures/small.png', async (route) => {
      await gate
      await route.continue()
    })

    await page.setViewportSize({ width: 1280, height: 720 })
    await page.goto(DEFAULT_FIXTURE, { waitUntil: 'domcontentloaded' })
    const image = page.locator(`.prose img[src="${SMALL_IMAGE}"]`)
    await expect(image).toHaveAttribute('data-image-preview', 'true')

    await image.evaluate((element) => {
      ;(element as HTMLElement).click()
    })
    await page.waitForTimeout(100)
    await expect(page.locator('.pswp')).toHaveCount(0)

    release?.()
    await expect(page.locator('.pswp')).toBeVisible()
    await expect(page.locator('.pswp img.pswp__img')).toHaveAttribute('alt', '小尺寸图片')
  })

  test('图片加载失败时不打开预览也不报错', async ({ page }) => {
    const pageErrors: string[] = []
    page.on('pageerror', (error) => pageErrors.push(error.message))
    await page.route('**/images/fixtures/small.png', (route) => route.abort())

    await page.setViewportSize({ width: 1280, height: 720 })
    await page.goto(DEFAULT_FIXTURE)
    await page.waitForFunction(() => {
      const images = Array.from(document.querySelectorAll<HTMLImageElement>('.prose img'))
      return images.length > 0 && images.every((image) => image.complete)
    })

    const broken = page.locator(`.prose img[src="${SMALL_IMAGE}"]`)
    await broken.click({ force: true })
    await page.waitForTimeout(200)

    await expect(page.locator('.pswp')).toHaveCount(0)
    expect(pageErrors).toEqual([])
  })
})

test('文章页、标签页、关于页不出现图片预览行为', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })

  for (const path of ['/posts', '/tags', '/about']) {
    await page.goto(path)
    const result = await page.evaluate(async (src) => {
      const image = document.createElement('img')
      image.src = src
      image.alt = '临时图片'
      const host = document.querySelector('main') ?? document.body
      host.append(image)
      await image.decode()
      image.click()
      return {
        previewAttr: image.getAttribute('data-image-preview'),
        cursor: getComputedStyle(image).cursor,
      }
    }, WIDE_IMAGE)
    await page.waitForTimeout(100)

    expect(result.previewAttr, `${path} 的图片被启用预览`).toBeNull()
    expect(result.cursor, `${path} 的图片光标被改变`).not.toBe('zoom-in')
    await expect(page.locator('.pswp'), `${path} 出现了预览蒙层`).toHaveCount(0)
  }
})
