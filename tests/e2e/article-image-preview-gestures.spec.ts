import { expect, test, type CDPSession, type Locator, type Page } from '@playwright/test'

const FIXTURE = '/posts/fixtures'
const WIDE_IMAGE = '/images/fixtures/wide.png'
const TALL_IMAGE = '/images/fixtures/tall.png'

const ZOOM_TOOLBAR = '.pswp__image-preview-zoom'
const ZOOM_RESET = '.pswp__image-preview-zoom-reset'

const PROSE_IMAGES_LOADED = () => {
  const images = Array.from(document.querySelectorAll<HTMLImageElement>('.prose img'))
  return images.length > 0 && images.every((image) => image.complete && image.naturalWidth > 0)
}

interface ImageRect {
  left: number
  top: number
  width: number
  height: number
  right: number
  bottom: number
}

async function openPreview(page: Page, src = WIDE_IMAGE) {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto(FIXTURE)
  await page.waitForFunction(PROSE_IMAGES_LOADED)
  await page.locator(`.prose img[src="${src}"]`).click()

  const lightbox = page.locator('.pswp')
  await expect(lightbox).toBeVisible()
  await expect(lightbox.locator(ZOOM_TOOLBAR)).toBeVisible()
  await expect(lightbox.locator('img.pswp__img')).toBeVisible()
  return lightbox
}

async function readPercent(lightbox: Locator) {
  const text = (await lightbox.locator(ZOOM_RESET).textContent())?.trim() ?? ''
  const match = /^(\d+)%$/.exec(text)
  if (!match) throw new Error(`缩放百分比文本格式不符合预期：${text}`)
  return Number(match[1])
}

async function readRect(lightbox: Locator): Promise<ImageRect> {
  return lightbox.locator('img.pswp__img').evaluate((image) => {
    const rect = image.getBoundingClientRect()
    return {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      right: rect.right,
      bottom: rect.bottom,
    }
  })
}

async function mouseDrag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 20 })
  // 停顿一下让 PhotoSwipe 的速度归零，避免松手后的惯性动画干扰断言
  await page.waitForTimeout(160)
  await page.mouse.up()
  await page.waitForTimeout(120)
}

interface TouchPoint {
  x: number
  y: number
  id: number
}

async function dispatchTouch(
  cdp: CDPSession,
  type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
  points: TouchPoint[],
) {
  await cdp.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : points,
  })
}

async function pinch(
  cdp: CDPSession,
  from: [TouchPoint, TouchPoint],
  to: [TouchPoint, TouchPoint],
  steps = 8,
) {
  await dispatchTouch(cdp, 'touchStart', from)
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    await dispatchTouch(
      cdp,
      'touchMove',
      from.map((point, index) => ({
        id: point.id,
        x: point.x + (to[index].x - point.x) * t,
        y: point.y + (to[index].y - point.y) * t,
      })) as [TouchPoint, TouchPoint],
    )
    await new Promise((resolve) => setTimeout(resolve, 20))
  }
  await dispatchTouch(cdp, 'touchEnd', [])
  await new Promise((resolve) => setTimeout(resolve, 80))
}

async function touchDrag(
  cdp: CDPSession,
  from: { x: number; y: number },
  to: { x: number; y: number },
  steps = 12,
) {
  const start: TouchPoint = { ...from, id: 1 }
  await dispatchTouch(cdp, 'touchStart', [start])
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    await dispatchTouch(cdp, 'touchMove', [
      { id: 1, x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t },
    ])
    await new Promise((resolve) => setTimeout(resolve, 20))
  }
  await new Promise((resolve) => setTimeout(resolve, 120))
  await dispatchTouch(cdp, 'touchEnd', [])
  await new Promise((resolve) => setTimeout(resolve, 120))
}

test.describe('文章详情页预览指针与触屏手势', () => {
  test('滚轮以光标位置为中心缩放，且不滚动页面', async ({ page }) => {
    const lightbox = await openPreview(page)
    expect(await readPercent(lightbox)).toBe(100)

    const before = await readRect(lightbox)
    const cursor = {
      x: before.left + before.width * 0.3,
      y: before.top + before.height * 0.5,
    }
    // 光标在图片内的相对位置（0–1）
    const u = (cursor.x - before.left) / before.width
    const v = (cursor.y - before.top) / before.height

    const scrollHeight = await page.evaluate(() => ({
      doc: document.documentElement.scrollHeight,
      viewport: window.innerHeight,
      scrollY: window.scrollY,
    }))
    expect(scrollHeight.doc).toBeGreaterThan(scrollHeight.viewport)

    await page.mouse.move(cursor.x, cursor.y)
    await page.mouse.wheel(0, -120)

    await expect.poll(() => readPercent(lightbox)).toBeGreaterThan(100)
    const after = await readRect(lightbox)
    expect(after.width).toBeGreaterThan(before.width * 1.05)

    // 缩放后光标下的同一图片点应仍停留在光标附近
    const anchored = {
      x: after.left + after.width * u,
      y: after.top + after.height * v,
    }
    expect(Math.abs(anchored.x - cursor.x)).toBeLessThanOrEqual(4)
    expect(Math.abs(anchored.y - cursor.y)).toBeLessThanOrEqual(4)

    // 蒙层打开时滚轮不会滚动后面的页面
    const scrollYAfter = await page.evaluate(() => window.scrollY)
    expect(scrollYAfter).toBe(scrollHeight.scrollY)
  })

  test('双击在适应窗口与 2x 之间切换', async ({ page }) => {
    const lightbox = await openPreview(page)
    const initial = await readRect(lightbox)
    expect(await readPercent(lightbox)).toBe(100)

    const center = { x: 640, y: 360 }
    await page.mouse.dblclick(center.x, center.y)

    await expect.poll(() => readPercent(lightbox)).toBe(200)
    const doubled = await readRect(lightbox)
    expect(doubled.width / initial.width).toBeCloseTo(2, 1)

    await page.mouse.dblclick(center.x, center.y)
    await expect.poll(() => readPercent(lightbox)).toBe(100)
    const restored = await readRect(lightbox)
    expect(restored.width).toBeCloseTo(initial.width, 1)
    expect(restored.left).toBeCloseTo(initial.left, 1)
    expect(restored.top).toBeCloseTo(initial.top, 1)
  })

  test('放大后拖拽可平移图片，适应窗口时拖拽不平移', async ({ page }) => {
    const lightbox = await openPreview(page)
    const atFit = await readRect(lightbox)

    await mouseDrag(page, { x: 640, y: 360 }, { x: 760, y: 440 })
    const fitAfterDrag = await readRect(lightbox)
    expect(fitAfterDrag.left).toBeCloseTo(atFit.left, 1)
    expect(fitAfterDrag.top).toBeCloseTo(atFit.top, 1)
    expect(await readPercent(lightbox)).toBe(100)

    await page.mouse.dblclick(640, 360)
    await expect.poll(() => readPercent(lightbox)).toBe(200)
    const before = await readRect(lightbox)

    await mouseDrag(page, { x: 640, y: 360 }, { x: 760, y: 420 })
    const after = await readRect(lightbox)
    expect(after.left - before.left).toBeGreaterThan(40)
    expect(after.top - before.top).toBeGreaterThan(20)
    expect(await readPercent(lightbox)).toBe(200)
  })

  test('放大后仅在图片溢出的方向上平移', async ({ page }) => {
    const lightbox = await openPreview(page, TALL_IMAGE)
    await page.mouse.dblclick(640, 360)
    await expect.poll(() => readPercent(lightbox)).toBe(200)
    const before = await readRect(lightbox)
    // 竖长图在 2x 时宽度仍小于视口，水平方向不应平移
    expect(before.width).toBeLessThan(1280 - 48)

    await mouseDrag(page, { x: 640, y: 360 }, { x: 760, y: 360 })
    const afterHorizontal = await readRect(lightbox)
    expect(afterHorizontal.left).toBeCloseTo(before.left, 1)

    await mouseDrag(page, { x: 640, y: 360 }, { x: 640, y: 480 })
    const afterVertical = await readRect(lightbox)
    expect(afterVertical.top - before.top).toBeGreaterThan(30)
    expect(afterVertical.left).toBeCloseTo(before.left, 1)
  })

  test('滚轮缩放限制在 0.5x–5x，边界处继续缩放不生效，百分比同步', async ({ page }) => {
    const lightbox = await openPreview(page)
    const initial = await readRect(lightbox)
    await page.mouse.move(640, 360)

    for (let i = 0; i < 30; i++) {
      await page.mouse.wheel(0, -200)
    }
    await expect.poll(() => readPercent(lightbox)).toBe(500)
    const maxed = await readRect(lightbox)
    expect(maxed.width / initial.width).toBeCloseTo(5, 1)

    await page.mouse.wheel(0, -200)
    expect(await readPercent(lightbox)).toBe(500)

    // 在 5x 边界拖拽平移不应触发回弹到 4x
    const beforeDrag = await readRect(lightbox)
    await mouseDrag(page, { x: 640, y: 360 }, { x: 740, y: 420 })
    const afterDrag = await readRect(lightbox)
    expect(afterDrag.left - beforeDrag.left).toBeGreaterThan(20)
    expect(await readPercent(lightbox)).toBe(500)

    for (let i = 0; i < 30; i++) {
      await page.mouse.wheel(0, 200)
    }
    await expect.poll(() => readPercent(lightbox)).toBe(50)

    await page.mouse.wheel(0, 200)
    expect(await readPercent(lightbox)).toBe(50)
  })
})

test.describe('文章详情页预览触屏手势', () => {
  test.use({ hasTouch: true })

  let cdp: CDPSession

  test.beforeEach(async ({ context, page }) => {
    cdp = await context.newCDPSession(page)
  })

  test('双指捏合缩放，放大后单指拖动平移，百分比实时更新', async ({ page }) => {
    const lightbox = await openPreview(page)
    const initial = await readRect(lightbox)

    await pinch(
      cdp,
      [
        { id: 1, x: 600, y: 360 },
        { id: 2, x: 680, y: 360 },
      ],
      [
        { id: 1, x: 560, y: 360 },
        { id: 2, x: 720, y: 360 },
      ],
    )

    const afterPinch = await readPercent(lightbox)
    expect(afterPinch).toBeGreaterThan(170)
    expect(afterPinch).toBeLessThan(230)
    expect((await readRect(lightbox)).width).toBeGreaterThan(initial.width * 1.5)

    const beforeDrag = await readRect(lightbox)
    await touchDrag(cdp, { x: 640, y: 360 }, { x: 760, y: 420 })
    const afterDrag = await readRect(lightbox)
    expect(afterDrag.left - beforeDrag.left).toBeGreaterThan(30)
    expect(afterDrag.top - beforeDrag.top).toBeGreaterThan(15)
    expect(await readPercent(lightbox)).toBe(afterPinch)
  })

  test('捏合缩放同样限制在 0.5x–5x', async ({ page }) => {
    const lightbox = await openPreview(page)
    const reset = lightbox.locator(ZOOM_RESET)

    // 从 80px 拉到 400px（5x）
    await pinch(
      cdp,
      [
        { id: 1, x: 600, y: 360 },
        { id: 2, x: 680, y: 360 },
      ],
      [
        { id: 1, x: 440, y: 360 },
        { id: 2, x: 840, y: 360 },
      ],
    )
    await expect.poll(() => readPercent(lightbox)).toBe(500)

    await reset.click()
    await expect(reset).toHaveText('100%')

    // 从 400px 捏到 40px（0.1x，应被钳制到 0.5x）
    await pinch(
      cdp,
      [
        { id: 1, x: 440, y: 360 },
        { id: 2, x: 840, y: 360 },
      ],
      [
        { id: 1, x: 620, y: 360 },
        { id: 2, x: 660, y: 360 },
      ],
    )
    await expect.poll(() => readPercent(lightbox)).toBe(50)
  })

  test('适应窗口时单指拖动不平移', async ({ page }) => {
    const lightbox = await openPreview(page)
    const before = await readRect(lightbox)
    await touchDrag(cdp, { x: 640, y: 360 }, { x: 760, y: 440 })
    const after = await readRect(lightbox)
    expect(after.left).toBeCloseTo(before.left, 1)
    expect(after.top).toBeCloseTo(before.top, 1)
    expect(await readPercent(lightbox)).toBe(100)
  })
})
