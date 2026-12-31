import { expect, type Locator, type Page } from '@playwright/test'

export const DEFAULT_FIXTURE = '/posts/fixtures'
export const SERIES_FIXTURE = '/posts/fixtures/article-detail'

export const WIDE_IMAGE = '/images/fixtures/wide.png'
export const TALL_IMAGE = '/images/fixtures/tall.png'
export const SMALL_IMAGE = '/images/fixtures/small.png'
export const LINKED_IMAGE = '/images/fixtures/linked.png'

export const ZOOM_TOOLBAR = '.pswp__image-preview-zoom'
export const ZOOM_RESET = '.pswp__image-preview-zoom-reset'

export const PROSE_IMAGES_LOADED = () => {
  const images = Array.from(document.querySelectorAll<HTMLImageElement>('.prose img'))
  return images.length > 0 && images.every((image) => image.complete && image.naturalWidth > 0)
}

export async function gotoFixture(page: Page, path = DEFAULT_FIXTURE) {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto(path)
  await page.waitForFunction(PROSE_IMAGES_LOADED)
}

export async function openPreview(page: Page, src = WIDE_IMAGE): Promise<Locator> {
  await gotoFixture(page)
  await page.locator(`.prose img[src="${src}"]`).click()

  const lightbox = page.locator('.pswp')
  await expect(lightbox).toBeVisible()
  await expect(lightbox.locator(ZOOM_TOOLBAR)).toBeVisible()
  await expect(lightbox.locator('img.pswp__img')).toBeVisible()
  return lightbox
}
