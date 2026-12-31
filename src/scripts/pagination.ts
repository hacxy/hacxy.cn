import { PAGE_SIZE, clampPage, pageItems, paginationHref, totalPagesOf } from '../utils/pagination'
import { normalizeTag } from '../utils/tags'

interface PaginationState {
  page: number
  totalPages: number
  basePath: string
  tag?: string
}

/** init：首次同步；push：拦截翻页点击；pop：浏览器前进 / 后退 */
type HistoryMode = 'init' | 'push' | 'pop'

const span = (text: string, className: string) => {
  const element = document.createElement('span')
  element.className = className
  element.textContent = text
  return element
}

const pageLink = (href: string, page: number, label: string, className = 'pagination-item') => {
  const link = document.createElement('a')
  link.className = className
  link.href = href
  link.dataset.page = String(page)
  link.textContent = label
  return link
}

function renderPagination(root: HTMLElement, state: PaginationState) {
  const { page, totalPages, basePath, tag } = state
  const fragment = document.createDocumentFragment()

  if (page > 1) {
    fragment.append(
      pageLink(
        paginationHref(basePath, page - 1, tag),
        page - 1,
        '上一页',
        'pagination-item pagination-step',
      ),
    )
  } else {
    const disabled = span('上一页', 'pagination-item pagination-step is-disabled')
    disabled.setAttribute('aria-disabled', 'true')
    fragment.append(disabled)
  }

  for (const token of pageItems(page, totalPages)) {
    if (token === 'ellipsis') {
      const ellipsis = span('…', 'pagination-ellipsis')
      ellipsis.setAttribute('aria-hidden', 'true')
      fragment.append(ellipsis)
    } else if (token === page) {
      const current = span(String(token), 'pagination-item is-current')
      current.setAttribute('aria-current', 'page')
      current.dataset.page = String(token)
      fragment.append(current)
    } else {
      fragment.append(pageLink(paginationHref(basePath, token, tag), token, String(token)))
    }
  }

  if (page < totalPages) {
    fragment.append(
      pageLink(
        paginationHref(basePath, page + 1, tag),
        page + 1,
        '下一页',
        'pagination-item pagination-step',
      ),
    )
  } else {
    const disabled = span('下一页', 'pagination-item pagination-step is-disabled')
    disabled.setAttribute('aria-disabled', 'true')
    fragment.append(disabled)
  }

  root.replaceChildren(fragment)
}

/** 普通左键点击（无修饰键）才由脚本接管，中键 / 右键 / Cmd+点击保持浏览器默认行为 */
const isPlainLeftClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

/** 翻页后把文章列表顶部对齐到视口顶部 */
function scrollToListTop(list: HTMLElement) {
  const top = list.getBoundingClientRect().top + window.scrollY
  window.scrollTo(0, Math.max(0, top))
}

export function initPagination() {
  const root = document.querySelector<HTMLElement>('[data-pagination-root]')
  const list = document.querySelector<HTMLElement>('[data-pagination-list]')
  if (!root || !list || root.dataset.paginationReady === 'true') return
  root.dataset.paginationReady = 'true'

  const items = Array.from(list.querySelectorAll<HTMLElement>('[data-pagination-item]'))
  const basePath = window.location.pathname || root.dataset.basePath || '/'
  const totalPages = totalPagesOf(items.length, PAGE_SIZE)

  const currentUrl = () => `${window.location.pathname}${window.location.search}`

  /** 查询串是唯一状态源：页面只认 `tag` 与 `page` 两个参数，其余参数在同步地址时丢弃 */
  const readQuery = () => {
    const params = new URLSearchParams(window.location.search)
    const rawTag = params.get('tag')
    const tag = (rawTag === null ? (root.dataset.tag ?? '') : normalizeTag(rawTag)) || undefined
    return { rawPage: params.get('page'), tag }
  }

  let currentPage = 0

  const applyState = (mode: HistoryMode, nextPage?: number) => {
    const query = readQuery()
    const tag = query.tag
    const page = clampPage(nextPage ?? query.rawPage, totalPages)
    const canonical = paginationHref(basePath, page, tag)

    if (currentUrl() !== canonical) {
      if (mode === 'push') history.pushState(null, '', canonical)
      else history.replaceState(history.state, '', canonical)
    }

    const pageChanged = page !== currentPage
    currentPage = page

    const start = (page - 1) * PAGE_SIZE
    const end = start + PAGE_SIZE
    for (const [index, item] of items.entries()) {
      item.hidden = index < start || index >= end
    }

    renderPagination(root, { page, totalPages, basePath, tag })
    root.dataset.currentPage = String(page)
    root.dataset.totalPages = String(totalPages)

    if (mode !== 'init' && pageChanged) {
      scrollToListTop(list)
      // 前进 / 后退时浏览器会在 popstate 之后恢复上一次的滚动位置，等它恢复完再复位一次
      if (mode === 'pop') requestAnimationFrame(() => scrollToListTop(list))
    }
  }

  // 首屏同步：非法 / 越界 / `?page=1` 用 replaceState 规范化为唯一地址
  applyState('init')

  // 翻页器条目会被就地重建，点击用事件委托挂在容器上
  root.addEventListener('click', (event) => {
    if (event.defaultPrevented || !isPlainLeftClick(event)) return
    const target = event.target
    if (!(target instanceof Element)) return

    const link = target.closest<HTMLAnchorElement>('a[href]')
    if (!link || !root.contains(link)) return
    if (link.target && link.target !== '_self') return
    if (link.hasAttribute('download')) return

    const page = Number(link.dataset.page)
    if (!Number.isInteger(page)) return

    event.preventDefault()
    applyState('push', page)
  })

  window.addEventListener('popstate', () => {
    applyState('pop')
  })
}
