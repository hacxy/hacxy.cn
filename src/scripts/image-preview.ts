import 'photoswipe/dist/photoswipe.css'

import '../styles/image-preview.css'

const pendingImages = new WeakSet<HTMLImageElement>()
let previewOpen = false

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
