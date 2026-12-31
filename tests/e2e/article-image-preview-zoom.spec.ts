import { expect, test, type Locator, type Page } from '@playwright/test'

const FIXTURE = '/posts/fixtures'
const WIDE_IMAGE = '/images/fixtures/wide.png'

const PROSE_IMAGES_LOADED = () => {
  const images = Array.from(document.querySelectorAll<HTMLImageElement>('.prose img'))
  return images.length > 0 && images.every((image) => image.complete && image.naturalWidth > 0)
}

const ZOOM_TOOLBAR = '.pswp__image-preview-zoom'
const ZOOM_RESET = '.pswp__image-preview-zoom-reset'

async function openPreview(page: Page) {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto(FIXTURE)
  await page.waitForFunction(PROSE_IMAGES_LOADED)
  await page.locator(`.prose img[src="${WIDE_IMAGE}"]`).click()

  const lightbox = page.locator('.pswp')
  await expect(lightbox).toBeVisible()
  await expect(lightbox.locator(ZOOM_TOOLBAR)).toBeVisible()
  return lightbox
}

async function readPercent(lightbox: Locator) {
  const text = (await lightbox.locator(ZOOM_RESET).textContent())?.trim() ?? ''
  const match = /^(\d+)%$/.exec(text)
  if (!match) throw new Error(`缩放百分比文本格式不符合预期：${text}`)
  return Number(match[1])
}

async function readPreviewImageWidth(lightbox: Locator) {
  return lightbox.locator('img.pswp__img').evaluate((image) => {
    return image.getBoundingClientRect().width
  })
}

/** 反复点击直到百分比不再变化（达到缩放边界） */
async function clickUntilBoundary(button: Locator, lightbox: Locator, maxClicks = 60) {
  let previous = await readPercent(lightbox)
  for (let i = 0; i < maxClicks; i++) {
    await button.click()
    const current = await readPercent(lightbox)
    if (current === previous) return current
    previous = current
  }
  throw new Error('缩放未在预期点击次数内到达边界')
}

test.describe('文章详情页预览缩放工具栏', () => {
  test('底部居中显示等宽小字工具栏，初始 100%', async ({ page }) => {
    const lightbox = await openPreview(page)

    const metrics = await page.evaluate((selector) => {
      const toolbar = document.querySelector<HTMLElement>(selector)
      if (!toolbar) throw new Error('未找到缩放工具栏')
      const rect = toolbar.getBoundingClientRect()
      const style = getComputedStyle(toolbar)
      const buttons = Array.from(toolbar.querySelectorAll<HTMLButtonElement>('button'))
      const colors = buttons.map((button) => getComputedStyle(button).color)
      return {
        labels: buttons.map((button) => button.textContent?.trim()),
        centerX: rect.left + rect.width / 2,
        viewportCenterX: window.innerWidth / 2,
        bottomGap: window.innerHeight - rect.bottom,
        fontFamily: style.fontFamily,
        fontSize: Number.parseFloat(style.fontSize),
        colors,
      }
    }, ZOOM_TOOLBAR)

    expect(metrics.labels).toEqual(['−', '100%', '＋'])
    expect(Math.abs(metrics.centerX - metrics.viewportCenterX)).toBeLessThanOrEqual(2)
    expect(metrics.bottomGap).toBeGreaterThanOrEqual(0)
    expect(metrics.bottomGap).toBeLessThanOrEqual(96)
    expect(metrics.fontFamily).toContain('monospace')
    expect(metrics.fontSize).toBeLessThanOrEqual(14)
    const palette = ['rgb(231, 233, 236)', 'rgb(139, 146, 156)']
    for (const color of metrics.colors) {
      expect(palette).toContain(color)
    }

    await expect(lightbox.locator(ZOOM_RESET)).toHaveText('100%')
  })

  test('点击 − / ＋ 按钮缩放，百分比与图片尺寸实时变化', async ({ page }) => {
    const lightbox = await openPreview(page)
    const zoomIn = lightbox.getByRole('button', { name: '放大' })
    const zoomOut = lightbox.getByRole('button', { name: '缩小' })

    const initialWidth = await readPreviewImageWidth(lightbox)
    await zoomIn.click()
    const afterZoomIn = await readPercent(lightbox)
    expect(afterZoomIn).toBeGreaterThan(100)
    expect(await readPreviewImageWidth(lightbox)).toBeGreaterThan(initialWidth * 1.05)

    await zoomIn.click()
    const afterSecondZoomIn = await readPercent(lightbox)
    expect(afterSecondZoomIn).toBeGreaterThan(afterZoomIn)

    await zoomOut.click()
    const afterZoomOut = await readPercent(lightbox)
    expect(afterZoomOut).toBeLessThan(afterSecondZoomIn)

    await zoomOut.click()
    expect(await readPercent(lightbox)).toBe(100)
  })

  test('键盘 + / - 缩放，0 重置为适应窗口', async ({ page }) => {
    const lightbox = await openPreview(page)

    await page.keyboard.press('+')
    const afterPlus = await readPercent(lightbox)
    expect(afterPlus).toBeGreaterThan(100)

    await page.keyboard.press('+')
    const afterSecondPlus = await readPercent(lightbox)
    expect(afterSecondPlus).toBeGreaterThan(afterPlus)

    await page.keyboard.press('-')
    const afterMinus = await readPercent(lightbox)
    expect(afterMinus).toBeLessThan(afterSecondPlus)

    await page.keyboard.press('0')
    await expect(lightbox.locator(ZOOM_RESET)).toHaveText('100%')
  })

  test('点击百分比或将焦点放在百分比按钮后按 0 均可重置', async ({ page }) => {
    const lightbox = await openPreview(page)
    const zoomIn = lightbox.getByRole('button', { name: '放大' })
    const reset = lightbox.getByRole('button', { name: '重置为适应窗口' })

    await zoomIn.click()
    await zoomIn.click()
    expect(await readPercent(lightbox)).toBeGreaterThan(100)

    await reset.click()
    await expect(reset).toHaveText('100%')

    await page.keyboard.press('-')
    await page.keyboard.press('-')
    expect(await readPercent(lightbox)).toBeLessThan(100)

    // 百分比控件是真实按钮，可被键盘聚焦
    await reset.focus()
    await expect(reset).toBeFocused()
    await page.keyboard.press('0')
    await expect(reset).toHaveText('100%')
  })

  test('缩放限制在 0.5x–5x，边界处继续缩放不生效', async ({ page }) => {
    const lightbox = await openPreview(page)
    const zoomIn = lightbox.getByRole('button', { name: '放大' })
    const zoomOut = lightbox.getByRole('button', { name: '缩小' })

    await expect(zoomOut).toBeVisible()
    expect(await clickUntilBoundary(zoomOut, lightbox)).toBe(50)
    await zoomOut.click()
    await expect(lightbox.locator(ZOOM_RESET)).toHaveText('50%')

    expect(await clickUntilBoundary(zoomIn, lightbox)).toBe(500)
    await zoomIn.click()
    await expect(lightbox.locator(ZOOM_RESET)).toHaveText('500%')
  })

  test('工具栏所有控件都具有明确的 aria-label', async ({ page }) => {
    const lightbox = await openPreview(page)

    const controls = lightbox.locator(`${ZOOM_TOOLBAR} button`)
    await expect(controls).toHaveCount(3)
    for (const control of await controls.all()) {
      const ariaLabel = await control.getAttribute('aria-label')
      expect(ariaLabel?.trim()).toBeTruthy()
    }
    await expect(lightbox.getByRole('button', { name: '缩小' })).toBeVisible()
    await expect(lightbox.getByRole('button', { name: '放大' })).toBeVisible()
    await expect(lightbox.getByRole('button', { name: '重置为适应窗口' })).toBeVisible()
  })
})
