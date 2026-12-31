import { PAGE_SIZE, clampPage, pageItems, paginationHref, totalPagesOf } from '../utils/pagination'
import { normalizeTag } from '../utils/tags'

interface PaginationState {
  page: number
  totalPages: number
  basePath: string
  tag?: string
}

interface TagElements {
  chips: HTMLAnchorElement[]
  filterBar: HTMLElement | null
  emptyState: HTMLElement | null
  currentTag: HTMLElement | null
  currentCount: HTMLElement | null
  postCount: HTMLElement | null
  emptyTag: HTMLElement | null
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

/** 标签页条目把归一后的标签数组放在 `data-tags` 里；文章页条目不参与标签筛选 */
function parseItemTags(item: HTMLElement): string[] {
  const raw = item.dataset.tags
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed)
      ? parsed.filter((tag): tag is string => typeof tag === 'string')
      : []
  } catch {
    return []
  }
}

function readTagElements(): TagElements {
  return {
    chips: Array.from(document.querySelectorAll<HTMLAnchorElement>('.tag-chip[data-tag]')),
    filterBar: document.querySelector<HTMLElement>('.filter-bar'),
    emptyState: document.querySelector<HTMLElement>('.empty'),
    currentTag: document.getElementById('current-tag'),
    currentCount: document.getElementById('current-count'),
    postCount: document.getElementById('post-count'),
    emptyTag: document.getElementById('empty-tag'),
  }
}

export function initPagination() {
  const root = document.querySelector<HTMLElement>('[data-pagination-root]')
  const list = document.querySelector<HTMLElement>('[data-pagination-list]')
  if (!root || !list || root.dataset.paginationReady === 'true') return
  root.dataset.paginationReady = 'true'

  const items = Array.from(list.querySelectorAll<HTMLElement>('[data-pagination-item]'))
  const basePath = window.location.pathname || root.dataset.basePath || '/'
  const baseTitle = document.title
  const tagElements = readTagElements()
  const supportsTagFilter = items.some((item) => item.dataset.tags !== undefined)

  const currentUrl = () => `${window.location.pathname}${window.location.search}`

  /** 查询串是唯一状态源：页面只认 `tag` 与 `page` 两个参数，其余参数在同步地址时丢弃 */
  const readQuery = () => {
    const params = new URLSearchParams(window.location.search)
    const rawTag = params.get('tag')
    return {
      rawPage: params.get('page'),
      rawTag,
      tag: rawTag === null ? undefined : normalizeTag(rawTag) || undefined,
    }
  }

  const updateTagView = (
    tag: string | undefined,
    rawTag: string | null,
    count: number,
    known: boolean,
  ) => {
    for (const chip of tagElements.chips) {
      if (tag !== undefined && known && chip.dataset.tag === tag) {
        chip.setAttribute('aria-current', 'true')
      } else {
        chip.removeAttribute('aria-current')
      }
    }
    if (tagElements.postCount) tagElements.postCount.textContent = String(count)

    if (tag === undefined) {
      if (tagElements.filterBar) tagElements.filterBar.hidden = true
      if (tagElements.emptyState) tagElements.emptyState.hidden = true
      if (tagElements.currentTag) tagElements.currentTag.textContent = ''
      if (tagElements.currentCount) tagElements.currentCount.textContent = '0'
      document.title = baseTitle
      return
    }

    if (known) {
      if (tagElements.filterBar) tagElements.filterBar.hidden = false
      if (tagElements.emptyState) tagElements.emptyState.hidden = true
      if (tagElements.currentTag) tagElements.currentTag.textContent = `#${tag}`
      if (tagElements.currentCount) tagElements.currentCount.textContent = String(count)
      document.title = `标签 #${tag} | Hacxy`
    } else {
      if (tagElements.filterBar) tagElements.filterBar.hidden = true
      if (tagElements.emptyState) tagElements.emptyState.hidden = false
      if (tagElements.emptyTag) tagElements.emptyTag.textContent = rawTag ?? tag
      document.title = '未找到标签 | Hacxy'
    }
  }

  let currentPage = 0

  const applyState = (mode: HistoryMode, nextPage?: number) => {
    const query = readQuery()
    const tag = query.tag

    const tagKnown = tag !== undefined && tagElements.chips.some((chip) => chip.dataset.tag === tag)
    let matched = items
    if (supportsTagFilter && tag !== undefined) {
      matched = tagKnown ? items.filter((item) => parseItemTags(item).includes(tag)) : []
    }

    const totalPages = totalPagesOf(matched.length, PAGE_SIZE)
    const page = clampPage(nextPage ?? query.rawPage, totalPages)
    const canonical = paginationHref(basePath, page, tag)

    if (currentUrl() !== canonical) {
      if (mode === 'push') history.pushState(null, '', canonical)
      else history.replaceState(history.state, '', canonical)
    }

    const pageChanged = page !== currentPage
    currentPage = page

    const start = (page - 1) * PAGE_SIZE
    const visible = new Set(matched.slice(start, start + PAGE_SIZE))
    for (const item of items) {
      item.hidden = !visible.has(item)
    }

    if (supportsTagFilter) updateTagView(tag, query.rawTag, matched.length, tagKnown)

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
