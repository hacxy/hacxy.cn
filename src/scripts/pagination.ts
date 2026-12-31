import { PAGE_SIZE, clampPage, pageItems, paginationHref, totalPagesOf } from '../utils/pagination'

interface PaginationState {
  page: number
  totalPages: number
  basePath: string
  tag?: string
}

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

function syncPagination(rawPage: string | null) {
  const root = document.querySelector<HTMLElement>('[data-pagination-root]')
  const list = document.querySelector<HTMLElement>('[data-pagination-list]')
  if (!root || !list) return

  const items = Array.from(list.querySelectorAll<HTMLElement>('[data-pagination-item]'))
  const basePath = window.location.pathname || root.dataset.basePath || '/'
  const tag = root.dataset.tag || undefined
  const totalPages = totalPagesOf(items.length, PAGE_SIZE)
  const page = clampPage(rawPage, totalPages)
  const start = (page - 1) * PAGE_SIZE
  const end = start + PAGE_SIZE

  for (const [index, item] of items.entries()) {
    item.hidden = index < start || index >= end
  }

  const state: PaginationState = { page, totalPages, basePath, tag }
  renderPagination(root, state)
  root.dataset.currentPage = String(page)
  root.dataset.totalPages = String(totalPages)

  const canonical = paginationHref(window.location.pathname, page, tag)
  if (`${window.location.pathname}${window.location.search}` !== canonical) {
    history.replaceState(null, '', canonical)
  }
}

export function initPagination() {
  syncPagination(new URLSearchParams(window.location.search).get('page'))
}
