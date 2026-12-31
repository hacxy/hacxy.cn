import { expect, test, type Page } from '@playwright/test'

const DEFAULT_FIXTURE = '/posts/fixtures'
const SERIES_FIXTURE = '/posts/fixtures/article-detail'

const WIDE_IMAGE = '/images/fixtures/wide.png'
const TALL_IMAGE = '/images/fixtures/tall.png'
const SMALL_IMAGE = '/images/fixtures/small.png'
const LINKED_IMAGE = '/images/fixtures/linked.png'

const PROSE_IMAGES_LOADED = () => {
  const images = Array.from(document.querySelectorAll<HTMLImageElement>('.prose img'))
  return images.length > 0 && images.every((image) => image.complete && image.naturalWidth > 0)
}

interface ImageMetrics {
  naturalWidth: number
  naturalHeight: number
  renderedWidth: number
  renderedHeight: number
  /** 图片中心与正文容器中心的水平偏移（px），正值表示偏右 */
  centerOffset: number
  proseWidth: number
}

async function measureImage(page: Page, src: string): Promise<ImageMetrics> {
  return page.evaluate((imageSrc) => {
    const image = document.querySelector<HTMLImageElement>(`.prose img[src="${imageSrc}"]`)
    const prose = document.querySelector<HTMLElement>('.prose')
    if (!image || !prose) {
      throw new Error(`未找到正文图片或正文容器：${imageSrc}`)
    }
    const imageRect = image.getBoundingClientRect()
    const proseRect = prose.getBoundingClientRect()
    return {
      naturalWidth: image.naturalWidth,
      naturalHeight: image.naturalHeight,
      renderedWidth: imageRect.width,
      renderedHeight: imageRect.height,
      centerOffset: imageRect.left + imageRect.width / 2 - (proseRect.left + proseRect.width / 2),
      proseWidth: proseRect.width,
    }
  }, src)
}

const layouts = [
  { name: '默认单栏布局', path: DEFAULT_FIXTURE },
  { name: '系列布局', path: SERIES_FIXTURE },
]

for (const layout of layouts) {
  test.describe(`文章详情页正文图片尺寸约束 - ${layout.name}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 })
      await page.goto(layout.path)
      await page.waitForFunction(PROSE_IMAGES_LOADED)
    })

    test('宽幅正文图片不超过正文容器宽度且保持宽高比', async ({ page }) => {
      const metrics = await measureImage(page, WIDE_IMAGE)
      const maxHeight = page.viewportSize()!.height * 0.6

      expect(metrics.naturalWidth).toBe(1600)
      expect(metrics.naturalHeight).toBe(800)
      expect(metrics.renderedWidth).toBeLessThanOrEqual(metrics.proseWidth + 0.5)
      expect(metrics.renderedWidth).toBeGreaterThan(metrics.proseWidth - 1)
      expect(metrics.renderedHeight).toBeLessThanOrEqual(maxHeight + 0.5)
      expect(
        Math.abs(
          metrics.renderedWidth / metrics.renderedHeight -
            metrics.naturalWidth / metrics.naturalHeight,
        ),
      ).toBeLessThan(0.01)
    })

    test('竖长正文图片高度限制在 60vh 内且保持宽高比', async ({ page }) => {
      const metrics = await measureImage(page, TALL_IMAGE)
      const maxHeight = page.viewportSize()!.height * 0.6

      expect(metrics.naturalWidth).toBe(400)
      expect(metrics.naturalHeight).toBe(2000)
      expect(metrics.renderedHeight).toBeLessThanOrEqual(maxHeight + 0.5)
      expect(metrics.renderedHeight).toBeGreaterThan(maxHeight - 1)
      expect(metrics.renderedWidth).toBeLessThanOrEqual(metrics.proseWidth + 0.5)
      expect(
        Math.abs(
          metrics.renderedWidth / metrics.renderedHeight -
            metrics.naturalWidth / metrics.naturalHeight,
        ),
      ).toBeLessThan(0.01)
    })

    test('小尺寸正文图片不被放大', async ({ page }) => {
      const metrics = await measureImage(page, SMALL_IMAGE)

      expect(metrics.naturalWidth).toBe(120)
      expect(metrics.naturalHeight).toBe(80)
      expect(metrics.renderedWidth).toBeCloseTo(120, 0)
      expect(metrics.renderedHeight).toBeCloseTo(80, 0)
    })

    test('被链接包裹的正文图片同样受尺寸约束', async ({ page }) => {
      const metrics = await measureImage(page, LINKED_IMAGE)
      const maxHeight = page.viewportSize()!.height * 0.6

      expect(metrics.naturalWidth).toBe(1600)
      expect(metrics.naturalHeight).toBe(1000)
      expect(metrics.renderedWidth).toBeLessThanOrEqual(metrics.proseWidth + 0.5)
      expect(metrics.renderedHeight).toBeLessThanOrEqual(maxHeight + 0.5)
      expect(metrics.renderedWidth).toBeLessThan(metrics.naturalWidth)
      // 按规格推算：在正文宽度与 60vh 中取更紧的约束，保持比例
      const expectedWidth = Math.min(
        metrics.naturalWidth,
        metrics.proseWidth,
        (maxHeight * metrics.naturalWidth) / metrics.naturalHeight,
      )
      expect(Math.abs(metrics.renderedWidth - expectedWidth)).toBeLessThan(0.5)
      expect(
        Math.abs(
          metrics.renderedWidth / metrics.renderedHeight -
            metrics.naturalWidth / metrics.naturalHeight,
        ),
      ).toBeLessThan(0.01)
    })

    test('每张正文图片水平居中', async ({ page }) => {
      for (const src of [WIDE_IMAGE, TALL_IMAGE, SMALL_IMAGE, LINKED_IMAGE]) {
        const metrics = await measureImage(page, src)
        expect(Math.abs(metrics.centerOffset), `${src} 未居中`).toBeLessThanOrEqual(1)
      }
    })

    test('测试样例同时包含正文图片、被链接包裹的图片与代码块', async ({ page }) => {
      await expect(page.locator(`.prose img[src="${WIDE_IMAGE}"]`)).toHaveCount(1)
      await expect(page.locator(`.prose a img[src="${LINKED_IMAGE}"]`)).toHaveCount(1)
      await expect(page.locator('.prose pre')).toHaveCount(2)
      await expect(page.locator('.prose pre', { hasText: '纯文本代码块' })).toHaveCount(1)
    })
  })
}

test('文章页、标签页、关于页的图片不受正文图片尺寸约束', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })

  for (const path of ['/posts', '/tags', '/about']) {
    await page.goto(path)
    const result = await page.evaluate(async (src) => {
      const image = document.createElement('img')
      image.src = src
      image.alt = ''
      const host = document.querySelector('main') ?? document.body
      host.append(image)
      await image.decode()
      const rect = image.getBoundingClientRect()
      const style = getComputedStyle(image)
      const metrics = {
        renderedWidth: rect.width,
        renderedHeight: rect.height,
        maxWidth: style.maxWidth,
        maxHeight: style.maxHeight,
      }
      image.remove()
      return metrics
    }, WIDE_IMAGE)

    expect(result, `${path} 的图片被意外约束`).toEqual({
      renderedWidth: 1600,
      renderedHeight: 800,
      maxWidth: 'none',
      maxHeight: 'none',
    })
  }
})
