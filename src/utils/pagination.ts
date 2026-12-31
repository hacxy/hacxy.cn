/** 全站唯一的分页篇数：文章页与标签页（含标签筛选结果）共用 */
export const PAGE_SIZE = 10

/** 页数不超过该值时全部显示页码，不出现省略号 */
const FULL_PAGE_LIMIT = 7

export type PageToken = number | 'ellipsis'

export interface PageResult<T> {
  items: T[]
  page: number
  totalPages: number
}

/** 条目总数对应的总页数；空列表也保留 1 页，避免只有一页时列表结构消失 */
export function totalPagesOf(itemCount: number, pageSize = PAGE_SIZE): number {
  if (itemCount <= 0 || pageSize <= 0) return 1
  return Math.max(1, Math.ceil(itemCount / pageSize))
}

/**
 * 解析并钳制原始 page 值：
 * 缺失、非数字、小于 1 一律落到第 1 页；超过最后一页钳制到最后一页。
 */
export function clampPage(rawPage: string | number | null | undefined, totalPages: number): number {
  const total = Math.max(1, Math.floor(totalPages))
  if (rawPage === null || rawPage === undefined) return 1

  const text = typeof rawPage === 'number' ? String(rawPage) : rawPage.trim()
  if (!/^\d+$/.test(text)) return 1

  const parsed = Number(text)
  if (!Number.isFinite(parsed)) return total
  if (parsed < 1) return 1
  return Math.min(Math.floor(parsed), total)
}

/** 按页码切片：页码越界时先钳制到有效范围，返回当前页条目、合法页码与总页数 */
export function slicePage<T>(
  items: readonly T[],
  page: number,
  pageSize = PAGE_SIZE,
): PageResult<T> {
  const totalPages = totalPagesOf(items.length, pageSize)
  const safePage = clampPage(page, totalPages)
  const start = (safePage - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    page: safePage,
    totalPages,
  }
}

/**
 * 翻页器页码序列：页数较少时显示全部页码；页数较多时只保留首页、末页与当前页 ±1，
 * 中间的空隙用 `'ellipsis'` 占位。
 */
export function pageItems(currentPage: number, totalPages: number): PageToken[] {
  const total = Math.max(1, Math.floor(totalPages))
  const current = clampPage(currentPage, total)

  if (total <= FULL_PAGE_LIMIT) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const pages = [...new Set([1, current - 1, current, current + 1, total])]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b)

  const tokens: PageToken[] = []
  for (const page of pages) {
    const previous = tokens.at(-1)
    if (typeof previous === 'number' && page - previous > 1) {
      tokens.push('ellipsis')
    }
    tokens.push(page)
  }
  return tokens
}

/**
 * 分页链接：基础路径 + 可选标签（调用方传入已归一的标签）+ 页码；
 * 第 1 页省略 `page` 参数，查询参数顺序固定为 `tag`、`page`。
 */
export function paginationHref(basePath: string, page: number, tag?: string): string {
  const params: string[] = []
  if (tag) params.push(`tag=${encodeURIComponent(tag)}`)
  if (page > 1) params.push(`page=${Math.floor(page)}`)
  return params.length > 0 ? `${basePath}?${params.join('&')}` : basePath
}
