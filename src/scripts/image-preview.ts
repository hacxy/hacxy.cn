import type PhotoSwipe from 'photoswipe'

import '../styles/image-preview.css'

/** 相对适应窗口（1x）的缩放范围与步长 */
const MIN_RELATIVE_ZOOM = 0.5
const MAX_RELATIVE_ZOOM = 5
const ZOOM_STEP = 0.25

type Point = { x: number; y: number }

interface ZoomableSlide {
  currZoomLevel: number
  zoomLevels: { fit: number }
  pan: Point
  bounds?: {
    min: Point
    max: Point
  }
  zoomTo(
    destZoomLevel: number,
    centerPoint?: Point,
    transitionDuration?: number | false,
    ignoreBounds?: boolean,
  ): void
  panTo(panX: number, panY: number): void
  isPannable(): boolean
}

const pendingImages = new WeakSet<HTMLImageElement>()
let previewOpen = false

function currentSlide(pswp: PhotoSwipe) {
  return pswp.currSlide as ZoomableSlide | null | undefined
}

function getRelativeZoom(slide: ZoomableSlide) {
  return slide.currZoomLevel / slide.zoomLevels.fit
}

function clampRelativeZoom(value: number) {
  return Math.min(MAX_RELATIVE_ZOOM, Math.max(MIN_RELATIVE_ZOOM, value))
}

/** 将目标相对缩放值（1x = 适应窗口）应用到当前预览图片，超出 0.5x–5x 的范围被钳制 */
function applyRelativeZoom(
  slide: ZoomableSlide | undefined | null,
  target: number,
  centerPoint?: Point,
) {
  if (!slide) return
  const fit = slide.zoomLevels.fit
  if (!fit) return
  const current = getRelativeZoom(slide)
  const clamped = clampRelativeZoom(target)
  if (Math.abs(clamped - current) < 1e-6) return
  slide.zoomTo(clamped * fit, centerPoint, 0, true)
}

/** 双击：放大时回到适应窗口，否则切换到 2x */
function toggleFitAndDoubleZoom(slide: ZoomableSlide | undefined | null, centerPoint?: Point) {
  if (!slide) return
  const current = getRelativeZoom(slide)
  applyRelativeZoom(slide, current > 1.01 ? 1 : 2, centerPoint)
}

function zoomBy(pswp: PhotoSwipe, delta: number) {
  const slide = currentSlide(pswp)
  if (!slide) return
  applyRelativeZoom(slide, getRelativeZoom(slide) + delta)
}

function resetZoom(pswp: PhotoSwipe) {
  applyRelativeZoom(currentSlide(pswp), 1)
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
        <button type="button" class="pswp__image-preview-zoom-reset" aria-label="当前缩放 100%，重置为适应窗口">100%</button>
        <button type="button" class="pswp__image-preview-zoom-in" aria-label="放大"><span aria-hidden="true">＋</span></button>
        <span class="pswp__image-preview-zoom-status" role="status" aria-live="polite" aria-atomic="true"></span>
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
        const status = element.querySelector<HTMLElement>('.pswp__image-preview-zoom-status')
        if (!zoomOutButton || !resetButton || !zoomInButton || !status) return

        const updateLabel = () => {
          const slide = currentSlide(pswp)
          const relative = slide ? getRelativeZoom(slide) : 1
          const text = `${Math.round(relative * 100)}%`
          resetButton.textContent = text
          resetButton.setAttribute('aria-label', `当前缩放 ${text}，重置为适应窗口`)
          status.textContent = `当前缩放 ${text}`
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

/** 滚轮缩放：以光标位置为锚点并阻止页面滚动 */
function bindWheelZoom(pswp: PhotoSwipe) {
  pswp.on('wheel', (event) => {
    event.preventDefault()

    const slide = currentSlide(pswp)
    if (!slide) return

    const wheel = event.originalEvent
    let zoomFactor = -wheel.deltaY
    if (wheel.deltaMode === 1) {
      zoomFactor *= 0.05
    } else {
      zoomFactor *= wheel.deltaMode ? 1 : 0.002
    }
    zoomFactor = 2 ** zoomFactor

    applyRelativeZoom(slide, getRelativeZoom(slide) * zoomFactor, {
      x: wheel.clientX,
      y: wheel.clientY,
    })
  })
}

function bindDoubleClickZoom(pswp: PhotoSwipe) {
  let element: HTMLElement | null = null
  let handler: ((event: MouseEvent) => void) | null = null

  pswp.on('afterInit', () => {
    element = pswp.element ?? null
    if (!element) return

    handler = (event: MouseEvent) => {
      const target = event.target as Element | null
      if (!target?.closest('.pswp__img')) return
      event.preventDefault()
      toggleFitAndDoubleZoom(currentSlide(pswp), {
        x: event.clientX,
        y: event.clientY,
      })
    }
    element.addEventListener('dblclick', handler)
  })

  pswp.on('destroy', () => {
    if (element && handler) {
      element.removeEventListener('dblclick', handler)
    }
    element = null
    handler = null
  })
}

/**
 * 指针与触屏手势：
 * - 双指捏合缩放、单指/鼠标拖拽平移均由本脚本计算，
 *   从而统一受 0.5x–5x 缩放范围与逐轴溢出约束；
 *   同时拦截 PhotoSwipe 内置拖拽/捏合，避免适应窗口时移动主滚动层或松手回弹。
 */
function bindPointerGestures(pswp: PhotoSwipe) {
  const pointers = new Map<number, { x: number; y: number; startX: number; startY: number }>()
  let pinchStartDistance = 0
  let pinchStartRelativeZoom = 1
  let gestureMoved = false

  const getPoints = () => Array.from(pointers.values())

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' && event.button > 0) return
    if (pointers.size === 0) gestureMoved = false
    pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
      startX: event.clientX,
      startY: event.clientY,
    })

    if (pointers.size === 2) {
      const [first, second] = getPoints()
      pinchStartDistance = Math.hypot(first.x - second.x, first.y - second.y)
      const slide = currentSlide(pswp)
      pinchStartRelativeZoom = slide ? getRelativeZoom(slide) : 1
    }
  }

  const onPointerMove = (event: PointerEvent) => {
    const pointer = pointers.get(event.pointerId)
    if (!pointer) return

    const previousX = pointer.x
    const previousY = pointer.y
    pointer.x = event.clientX
    pointer.y = event.clientY
    if (Math.hypot(pointer.x - pointer.startX, pointer.y - pointer.startY) > 6) {
      gestureMoved = true
    }

    const slide = currentSlide(pswp)
    if (!slide) return

    if (pointers.size >= 2) {
      if (pinchStartDistance <= 0) return
      const [first, second] = getPoints()
      const distance = Math.hypot(first.x - second.x, first.y - second.y)
      if (distance <= 0) return

      applyRelativeZoom(slide, pinchStartRelativeZoom * (distance / pinchStartDistance), {
        x: (first.x + second.x) / 2,
        y: (first.y + second.y) / 2,
      })
      return
    }

    if (pointers.size !== 1 || !slide.isPannable()) return

    const deltaX = pointer.x - previousX
    const deltaY = pointer.y - previousY
    if (!deltaX && !deltaY) return

    const bounds = slide.bounds
    const canPanX = !bounds || bounds.min.x !== bounds.max.x
    const canPanY = !bounds || bounds.min.y !== bounds.max.y
    const nextX = canPanX ? slide.pan.x + deltaX : slide.pan.x
    const nextY = canPanY ? slide.pan.y + deltaY : slide.pan.y
    if (nextX !== slide.pan.x || nextY !== slide.pan.y) {
      slide.panTo(nextX, nextY)
    }
  }

  const onPointerUp = (event: PointerEvent) => {
    pointers.delete(event.pointerId)
    if (pointers.size < 2) pinchStartDistance = 0
  }

  pswp.on('pointerMove', (event) => {
    event.preventDefault()
  })

  // 拖拽/捏合结束后不应再触发点击（避免平移结束时误触背景关闭或图片缩放）
  pswp.on('pointerUp', (event) => {
    if (gestureMoved) event.preventDefault()
  })

  pswp.on('afterInit', () => {
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
  })

  pswp.on('destroy', () => {
    window.removeEventListener('pointerdown', onPointerDown)
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerUp)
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

  // 禁用 PhotoSwipe 内置的 z 切换缩放与方向键导航/平移，只保留规格约定的快捷键
  pswp.on('keydown', (event) => {
    const key = event.originalEvent.key
    if (key === 'z' || key === 'Z' || key.startsWith('Arrow')) {
      event.preventDefault()
    }
  })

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

    const [{ default: PhotoSwipe }] = await Promise.all([
      import('photoswipe'),
      import('photoswipe/dist/photoswipe.css'),
    ])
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
      // 顶部与底部留出空间：顶部给关闭按钮，底部给缩放工具栏
      padding: { top: 64, bottom: 88, left: 24, right: 24 },
      showHideAnimationType: 'none',
      bgClickAction: 'close',
      escKey: true,
      arrowKeys: false,
      arrowPrev: false,
      arrowNext: false,
      zoom: false,
      close: false,
      counter: false,
      // 单图预览：禁用翻页、下拉关闭与捏合关闭，缩放范围与工具栏统一为 0.5x–5x
      allowPanToNext: false,
      pinchToClose: false,
      closeOnVerticalDrag: false,
      imageClickAction: false,
      wheelToZoom: true,
      doubleTapAction: false,
      maxZoomLevel: (zoomLevels) => zoomLevels.fit * MAX_RELATIVE_ZOOM,
      secondaryZoomLevel: (zoomLevels) => zoomLevels.fit * 2,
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
    bindWheelZoom(pswp)
    bindDoubleClickZoom(pswp)
    bindPointerGestures(pswp)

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
