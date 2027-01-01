import { expect, test, type Page } from '@playwright/test'

import { DEFAULT_FIXTURE, SERIES_FIXTURE, gotoFixture } from './helpers'

const JS_CODE = 'const answer = 42\nconsole.log(answer)'
const TEXT_CODE = '纯文本代码块\n第二行'
const CODE_CONTENTS = [JS_CODE, TEXT_CODE]

interface CopyProbe {
  writeAttempts: number
  execCalls: number
  fallbackText: string | null
}

const COPY_BUTTON_NAME = /^(复制|已复制|复制失败)$/

function copyButtons(page: Page) {
  return page.locator('.prose').getByRole('button', { name: COPY_BUTTON_NAME })
}

/** 在页面内注入剪贴板探针：writeText 被拒绝或不存在，并记录 execCommand('copy') 的降级文本 */
const installCopyStub = ({ mode, execResult }: { mode: string; execResult: boolean }) => {
  const probe = { writeAttempts: 0, execCalls: 0, fallbackText: null as string | null }
  ;(window as Window & { __copyProbe?: typeof probe }).__copyProbe = probe

  if (mode === 'unavailable') {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, get: () => undefined })
  } else {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: () => {
          probe.writeAttempts += 1
          return Promise.reject(new Error('clipboard denied'))
        },
      },
    })
  }

  const originalExecCommand = document.execCommand.bind(document)
  document.execCommand = (command: string) => {
    if (command === 'copy') {
      probe.execCalls += 1
      const active = document.activeElement
      probe.fallbackText = active instanceof HTMLTextAreaElement ? active.value : null
      return execResult
    }
    return originalExecCommand(command)
  }
}

const readCopyProbe = (page: Page) =>
  page.evaluate(() => (window as Window & { __copyProbe?: CopyProbe }).__copyProbe!)

const layouts = [
  { name: '默认单栏布局', path: DEFAULT_FIXTURE },
  { name: '系列布局', path: SERIES_FIXTURE },
]

test.describe('文章详情页正文代码块一键复制', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

  for (const layout of layouts) {
    test.describe(layout.name, () => {
      test.beforeEach(async ({ page }) => {
        await gotoFixture(page, layout.path)
      })

      test('每个正文代码块都有一个位于标题栏右上角的复制按钮，行内代码没有', async ({ page }) => {
        const pres = page.locator('.prose pre')
        await expect(pres).toHaveCount(2)
        await expect(copyButtons(page)).toHaveCount(2)
        await expect(copyButtons(page).nth(0)).toHaveText('复制')
        await expect(copyButtons(page).nth(1)).toHaveText('复制')

        const inlineCode = page.locator('.prose p code')
        await expect(inlineCode).toHaveCount(1)
        await expect(inlineCode.locator('button')).toHaveCount(0)
        await expect(page.locator('.prose button')).toHaveCount(2)
        await expect(page.locator('.prose p button')).toHaveCount(0)

        const geometry = await page.evaluate(() => {
          const block = document.querySelector('.prose .code-block')!
          const pre = block.querySelector('pre')!
          const button = block.querySelector('button')!
          const blockRect = block.getBoundingClientRect()
          const preRect = pre.getBoundingClientRect()
          const buttonRect = button.getBoundingClientRect()
          return {
            language: block.getAttribute('data-language'),
            topOffset: buttonRect.top - blockRect.top,
            rightOffset: blockRect.right - buttonRect.right,
            insideHeader:
              buttonRect.left >= blockRect.left &&
              buttonRect.right <= blockRect.right + 1 &&
              buttonRect.top >= blockRect.top - 1 &&
              buttonRect.bottom <= preRect.top + 1,
          }
        })
        expect(geometry.language).toBe('js')
        expect(geometry.insideHeader).toBe(true)
        expect(geometry.topOffset).toBeGreaterThanOrEqual(0)
        expect(geometry.topOffset).toBeLessThanOrEqual(16)
        expect(geometry.rightOffset).toBeGreaterThanOrEqual(0)
        expect(geometry.rightOffset).toBeLessThanOrEqual(24)
      })

      test('代码块横向滚动时复制按钮固定在右上角不随之滚动', async ({ page }) => {
        const pre = page.locator('.prose pre').first()
        const button = copyButtons(page).first()
        await expect(button).toBeVisible()
        const before = await button.boundingBox()
        expect(before).not.toBeNull()

        const scroll = await pre.evaluate((element) => {
          const code = element.querySelector('code')
          if (code instanceof HTMLElement) {
            code.style.whiteSpace = 'nowrap'
            code.style.display = 'inline-block'
            code.style.minWidth = '2000px'
          }
          element.scrollLeft = 400
          return {
            scrollLeft: element.scrollLeft,
            scrollWidth: element.scrollWidth,
            clientWidth: element.clientWidth,
          }
        })
        expect(scroll.scrollWidth).toBeGreaterThan(scroll.clientWidth)
        expect(scroll.scrollLeft).toBeGreaterThan(0)

        const after = await button.boundingBox()
        expect(after).not.toBeNull()
        expect(after!.x).toBeCloseTo(before!.x, 0)
        expect(after!.y).toBeCloseTo(before!.y, 0)
      })

      test('复制成功写入代码块纯文本', async ({ page }) => {
        const buttons = copyButtons(page)
        await expect(buttons).toHaveCount(2)

        for (const [index, expected] of CODE_CONTENTS.entries()) {
          const button = buttons.nth(index)
          await button.click()
          await expect(button).toHaveText('已复制')

          const copied = await page.evaluate(() => navigator.clipboard.readText())
          expect(copied, `第 ${index + 1} 个代码块复制内容不符`).toBe(expected)
          expect(copied).not.toContain('复制')
        }
      })

      test('复制成功后显示「已复制」并在约 2 秒后恢复「复制」', async ({ page }) => {
        const button = copyButtons(page).first()
        await button.click()
        await expect(button).toHaveText('已复制')
        await page.waitForTimeout(1000)
        await expect(button).toHaveText('已复制')
        await expect(button).toHaveText('复制', { timeout: 1800 })
      })

      test('复制按钮默认隐藏，hover 代码块与键盘 focus 时显示', async ({ page }) => {
        const button = copyButtons(page).first()
        await expect(button).toHaveCount(1)

        const restingOpacity = await button.evaluate((el) => getComputedStyle(el).opacity)
        expect(Number(restingOpacity)).toBe(0)

        await page.locator('.prose pre').first().hover()
        await expect
          .poll(async () => Number(await button.evaluate((el) => getComputedStyle(el).opacity)))
          .toBe(1)

        await page.mouse.move(0, 0)
        await expect
          .poll(async () => Number(await button.evaluate((el) => getComputedStyle(el).opacity)))
          .toBe(0)

        let focused = false
        for (let i = 0; i < 30 && !focused; i += 1) {
          await page.keyboard.press('Tab')
          focused = await page.evaluate(() =>
            Boolean(document.activeElement?.classList.contains('code-copy-button')),
          )
        }
        expect(focused).toBe(true)
        await expect
          .poll(async () =>
            Number(
              await page.evaluate(
                () => getComputedStyle(document.activeElement as HTMLElement).opacity,
              ),
            ),
          )
          .toBe(1)
      })
    })
  }

  test('复制按钮的可访问名称与可见文案同步，状态经 live region 播报', async ({ page }) => {
    await gotoFixture(page, DEFAULT_FIXTURE)
    const button = copyButtons(page).first()
    await expect(button).toHaveAccessibleName('复制')
    await expect(button).toHaveAttribute('aria-describedby', /code-copy-context/)

    await button.click()
    await expect(button).toHaveAccessibleName('已复制')

    const status = page.locator('.prose .code-copy-status').first()
    await expect(status).toHaveAttribute('aria-live', 'polite')
    await expect(status).toHaveText('已复制')
  })

  test('Clipboard API 被拒绝时降级到 execCommand 复制', async ({ page }) => {
    await page.addInitScript(installCopyStub, { mode: 'deny', execResult: true })
    await gotoFixture(page, DEFAULT_FIXTURE)

    const button = copyButtons(page).nth(1)
    await button.click()
    await expect(button).toHaveText('已复制')
    await expect(button).toHaveAccessibleName('已复制')

    const probe = await readCopyProbe(page)
    expect(probe.writeAttempts).toBe(1)
    expect(probe.execCalls).toBe(1)
    expect(probe.fallbackText).toBe(TEXT_CODE)
  })

  test('Clipboard API 不可用时降级到 execCommand 复制', async ({ page }) => {
    await page.addInitScript(installCopyStub, { mode: 'unavailable', execResult: true })
    await gotoFixture(page, DEFAULT_FIXTURE)

    const button = copyButtons(page).first()
    await button.click()
    await expect(button).toHaveText('已复制')

    const probe = await readCopyProbe(page)
    expect(probe.writeAttempts).toBe(0)
    expect(probe.execCalls).toBe(1)
    expect(probe.fallbackText).toBe(JS_CODE)
  })

  test('Clipboard API 与 execCommand 都失败时显示「复制失败」', async ({ page }) => {
    await page.addInitScript(installCopyStub, { mode: 'deny', execResult: false })
    await gotoFixture(page, DEFAULT_FIXTURE)

    const button = copyButtons(page).first()
    await button.click()
    await expect(button).toHaveText('复制失败')

    const probe = await readCopyProbe(page)
    expect(probe.writeAttempts).toBe(1)
    expect(probe.execCalls).toBe(1)
  })

  test('文章页、标签页、关于页不出现复制按钮', async ({ page }) => {
    for (const path of ['/posts', '/tags', '/about']) {
      await page.goto(path)
      await expect(page.getByRole('button', { name: COPY_BUTTON_NAME })).toHaveCount(0)
      await expect(page.locator('.prose pre button')).toHaveCount(0)
    }
  })
})

test.describe('触屏设备上的代码块复制按钮', () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  })

  test('按钮始终可见可点', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: () => Promise.resolve() },
      })
    })
    await page.goto(DEFAULT_FIXTURE)
    const button = copyButtons(page).first()
    await expect(button).toBeVisible()
    const opacity = await button.evaluate((el) => Number(getComputedStyle(el).opacity))
    expect(opacity).toBe(1)

    await button.tap()
    await expect(button).toHaveText('已复制')
  })
})
