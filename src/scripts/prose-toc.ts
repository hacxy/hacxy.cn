/**
 * 文章详情页目录轨的渐进增强：
 * 1. 给正文二 / 三级标题追加可复制的 `#` 锚点链接（只在运行时注入，不进入 RSS 订阅内容）；
 * 2. 滚动时在右侧目录轨中高亮当前所在小节，并同步 `aria-current="location"`。
 *
 * 目录本身由页面在构建期按标题数据渲染（`nav.prose-toc`），无脚本时也能跳转。
 */
const HEADING_SELECTOR = 'h2[id], h3[id]'
/** 标题顶部滚到视口这个位置以内，才算进入该小节；需盖过吸顶顶栏 */
const ACTIVE_OFFSET = 140

interface TocItem {
  link: HTMLAnchorElement
  heading: HTMLElement | null
}

function addHeadingAnchors(prose: HTMLElement) {
  for (const heading of prose.querySelectorAll<HTMLElement>(HEADING_SELECTOR)) {
    if (heading.querySelector('.heading-anchor')) continue
    const anchor = document.createElement('a')
    anchor.className = 'heading-anchor'
    anchor.href = `#${heading.id}`
    anchor.textContent = '#'
    anchor.setAttribute('aria-label', '本节链接')
    heading.append(anchor)
  }
}

function bindTocHighlight() {
  const toc = document.querySelector<HTMLElement>('.prose-toc')
  if (!toc) return

  const items: TocItem[] = Array.from(toc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')).map(
    (link) => ({
      link,
      heading: document.getElementById(decodeURIComponent(link.hash.slice(1))),
    }),
  )
  if (items.length === 0) return

  let scheduled = false
  const update = () => {
    scheduled = false
    let active = items[0]
    for (const item of items) {
      if (item.heading && item.heading.getBoundingClientRect().top - ACTIVE_OFFSET <= 0) {
        active = item
      } else {
        break
      }
    }
    for (const item of items) {
      const isActive = item === active
      item.link.classList.toggle('is-active', isActive)
      if (isActive) item.link.setAttribute('aria-current', 'location')
      else item.link.removeAttribute('aria-current')
    }
  }

  const schedule = () => {
    if (scheduled) return
    scheduled = true
    window.requestAnimationFrame(update)
  }

  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })
  update()
}

export function initProseToc() {
  const prose = document.querySelector<HTMLElement>('.prose')
  if (!prose || prose.dataset.proseTocReady === 'true') return
  prose.dataset.proseTocReady = 'true'

  addHeadingAnchors(prose)
  bindTocHighlight()
}
