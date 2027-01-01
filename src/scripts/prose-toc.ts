/**
 * 文章详情页目录（宽屏目录轨 + 窄屏目录条）的渐进增强：
 * 1. 给正文二 / 三级标题追加可复制的 `#` 锚点链接（只在运行时注入，不进入 RSS 订阅内容）；
 * 2. 滚动时高亮当前所在小节，同步 `aria-current="location"`、目录条上的当前小节文案与阅读进度。
 *
 * 目录本身由页面在构建期按标题数据渲染（`nav.prose-toc` 与 `.prose-toc-bar`），无脚本时也能跳转。
 */
const HEADING_SELECTOR = 'h2[id], h3[id]'
/** 目录：宽屏目录轨与窄屏目录条，两者共享同一份高亮状态 */
const TOC_LINK_SELECTOR = '.prose-toc a[href^="#"], .prose-toc-bar a[href^="#"]'
const PROSE_HEADING_SELECTOR = '.prose h2[id], .prose h3[id]'
/** 标题顶部滚到视口这个位置以内，才算进入该小节；需盖过吸顶顶栏 */
const ACTIVE_OFFSET = 140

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
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(TOC_LINK_SELECTOR))
  const headings = Array.from(document.querySelectorAll<HTMLElement>(PROSE_HEADING_SELECTOR))
  if (links.length === 0 || headings.length === 0) return

  const textById = new Map(
    links.map((link) => [decodeURIComponent(link.hash.slice(1)), link.textContent?.trim() ?? '']),
  )
  const currentLabel = document.querySelector<HTMLElement>('[data-prose-toc-current]')
  const progressBar = document.querySelector<HTMLElement>('[data-prose-toc-progress]')

  let scheduled = false
  const update = () => {
    scheduled = false
    let active = headings[0]
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top - ACTIVE_OFFSET <= 0) {
        active = heading
      } else {
        break
      }
    }

    const activeId = active.id
    for (const link of links) {
      const isActive = decodeURIComponent(link.hash.slice(1)) === activeId
      link.classList.toggle('is-active', isActive)
      if (isActive) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }

    if (currentLabel) currentLabel.textContent = textById.get(activeId) ?? ''

    if (progressBar) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0
      progressBar.style.transform = `scaleX(${progress})`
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
