import 'photoswipe/dist/photoswipe.css'

import type PhotoSwipe from 'photoswipe'

import '../styles/image-preview.css'

/** 相对适应窗口（1x）的缩放范围与步长 */
const MIN_RELATIVE_ZOOM = 0.5
const MAX_RELATIVE_ZOOM = 5
const ZOOM_STEP = 0.25

interface ZoomableSlide {
  currZoomLevel: number
  zoomLevels: { fit: number }
  zoomTo(
    destZoomLevel: number,
    centerPoint?: { x: number; y: number },
    transitionDuration?: number | false,
    ignoreBounds?: boolean,
  ): void
}

const pendingImages = new WeakSet<HTMLImageElement>()
let previewOpen = false

function getRelativeZoom(slide: ZoomableSlide) {
  return slide.currZoomLevel / slide.zoomLevels.fit
}

function clampRelativeZoom(value: number) {
  return Math.min(MAX_RELATIVE_ZOOM, Math.max(MIN_RELATIVE_ZOOM, value))
}

/** 将目标相对缩放值（1x = 适应窗口）应用到当前预览图片，超出 0.5x–5x 的范围被钳制 */
function applyRelativeZoom(slide: ZoomableSlide | undefined | null, target: number) {
  if (!slide) return
  const fit = slide.zoomLevels.fit
  if (!fit) return
  const current = getRelativeZoom(slide)
  const clamped = clampRelativeZoom(target)
  if (Math.abs(clamped - current) < 1e-6) return
  slide.zoomTo(clamped * fit, undefined, 0, true)
}

function zoomBy(pswp: PhotoSwipe, delta: number) {
  const slide = pswp.currSlide as ZoomableSlide | null | undefined
  if (!slide) return
  applyRelativeZoom(slide, getRelativeZoom(slide) + delta)
}

function resetZoom(pswp: PhotoSwipe) {
  applyRelativeZoom(pswp.currSlide as ZoomableSlide | null | undefined, 1)
}

function registerZoomControls(pswp: PhotoSwipe) {
  pswp.on('uiRegister', () => {
    pswp.ui?.registerElement({
      name: 'imagePreviewZoom',
      className: 'pswp__image-preview-zoom',
      tagName: 'div',
      appendTo: 'root',
      order: 30,
      html: `
        <button type="button" class="pswp__image-preview-zoom-out" aria-label="缩小"><span aria-hidden="true">−</span></button>
        <button type="button" class="pswp__image-preview-zoom-reset" aria-label="重置为适应窗口">100%</button>
        <button type="button" class="pswp__image-preview-zoom-in" aria-label="放大"><span aria-hidden="true">＋</span></button>
      `,
      onInit: (element) => {
        element.setAttribute('role', 'toolbar')
        element.setAttribute('aria-label', '缩放')

        const zoomOutButton = element.querySelector<HTMLButtonElement>(
          '.pswp__image-preview-zoom-out',
        )
        const resetButton = element.querySelector<HTMLButtonElement>(
          '.pswp__image-preview-zoom-reset',
        )
        const zoomInButton = element.querySelector<HTMLButtonElement>(
          '.pswp__image-preview-zoom-in',
        )
        if (!zoomOutButton || !resetButton || !zoomInButton) return

        const updateLabel = () => {
          const slide = pswp.currSlide as ZoomableSlide | null | undefined
          const relative = slide ? getRelativeZoom(slide) : 1
          resetButton.textContent = `${Math.round(relative * 100)}%`
        }

        zoomOutButton.addEventListener('click', () => {
          zoomBy(pswp, -ZOOM_STEP)
          updateLabel()
        })
        zoomInButton.addEventListener('click', () => {
          zoomBy(pswp, ZOOM_STEP)
          updateLabel()
        })
        resetButton.addEventListener('click', () => {
          resetZoom(pswp)
          updateLabel()
        })

        // 滚轮、捏合等其它缩放路径也会实时反映到百分比
        pswp.on('zoomPanUpdate', updateLabel)
        updateLabel()
      },
    })
  })
}

function bindZoomKeyboard(pswp: PhotoSwipe) {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return

    switch (event.key) {
      case '+':
      case '=': {
        event.preventDefault()
        zoomBy(pswp, ZOOM_STEP)
        break
      }
      case '-':
      case '_': {
        event.preventDefault()
        zoomBy(pswp, -ZOOM_STEP)
        break
      }
      case '0': {
        event.preventDefault()
        resetZoom(pswp)
        break
      }
      default:
    }
  }

  pswp.on('afterInit', () => {
    document.addEventListener('keydown', onKeyDown)
  })
  pswp.on('destroy', () => {
    document.removeEventListener('keydown', onKeyDown)
  })
}

/**
 * 文章详情页正文图片预览：只增强 `.prose` 内不在链接中的图片，
 * 点击后动态加载 PhotoSwipe 打开全屏蒙层。
 */
export function initImagePreview() {
  const prose = document.querySelector<HTMLElement>('.prose')
  if (!prose || prose.dataset.imagePreviewReady === 'true') return
  prose.dataset.imagePreviewReady = 'true'

  const images = Array.from(prose.querySelectorAll<HTMLImageElement>('img')).filter(
    (image) => !image.closest('a'),
  )

  for (const image of images) {
    image.dataset.imagePreview = 'true'
    image.tabIndex = 0
    image.setAttribute('role', 'button')
    image.setAttribute('aria-haspopup', 'dialog')
    image.addEventListener('click', () => {
      void openPreview(image)
    })
    image.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      void openPreview(image)
    })
  }
}

function isImageReady(image: HTMLImageElement) {
  return image.complete && image.naturalWidth > 0 && image.naturalHeight > 0
}

/** 图片尚未加载完成时等待 load / error；加载失败返回 false，安全跳过预览 */
function waitForImageReady(image: HTMLImageElement) {
  if (image.complete) return Promise.resolve(isImageReady(image))

  return new Promise<boolean>((resolve) => {
    const finish = (ready: boolean) => {
      image.removeEventListener('load', onLoad)
      image.removeEventListener('error', onError)
      resolve(ready)
    }
    const onLoad = () => {
      finish(isImageReady(image))
    }
    const onError = () => {
      finish(false)
    }
    image.addEventListener('load', onLoad)
    image.addEventListener('error', onError)
  })
}

async function openPreview(image: HTMLImageElement) {
  if (previewOpen || pendingImages.has(image)) return
  pendingImages.add(image)

  try {
    if (!(await waitForImageReady(image))) return
    if (previewOpen) return

    // 让 PhotoSwipe 记录触发元素并在关闭时把焦点还原
    image.focus({ preventScroll: true })

    const { default: PhotoSwipe } = await import('photoswipe')
    if (previewOpen) return

    const pswp = new PhotoSwipe({
      dataSource: [
        {
          src: image.currentSrc || image.src,
          width: image.naturalWidth,
          height: image.naturalHeight,
          alt: image.alt,
        },
      ],
      index: 0,
      bgOpacity: 0.94,
      // 顶部与底部留出空间：顶部给关闭按钮，底部给缩放工具栏（#119）
      padding: { top: 64, bottom: 88, left: 24, right: 24 },
      showHideAnimationType: 'none',
      bgClickAction: 'close',
      escKey: true,
      arrowPrev: false,
      arrowNext: false,
      zoom: false,
      close: false,
      counter: false,
    })

    previewOpen = true
    pswp.on('destroy', () => {
      previewOpen = false
    })

    pswp.on('uiRegister', () => {
      pswp.ui?.registerElement({
        name: 'imagePreviewClose',
        className: 'pswp__button--image-preview-close',
        isButton: true,
        tagName: 'button',
        ariaLabel: '关闭预览',
        title: '关闭预览',
        order: 20,
        appendTo: 'root',
        html: '<span aria-hidden="true">×</span>',
        onClick: (_event, _element, lightbox) => {
          lightbox.close()
        },
      })
    })

    registerZoomControls(pswp)
    bindZoomKeyboard(pswp)

    pswp.on('afterInit', () => {
      pswp.element?.setAttribute('aria-label', '图片预览')
    })

    if (!pswp.init()) {
      previewOpen = false
    }
  } catch {
    previewOpen = false
  } finally {
    pendingImages.delete(image)
  }
}
