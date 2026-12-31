import type { CollectionEntry } from 'astro:content'

export type Post = CollectionEntry<'blog'>

/** 标签归一：去空格 + 小写，展示、URL 与筛选用同一个值 */
export const normalizeTag = (tag: string) => tag.trim().toLowerCase()

/** 标签页筛选地址：`/tags/?tag=<归一后的标签>` */
export const tagHref = (tag: string) => `/tags/?tag=${encodeURIComponent(normalizeTag(tag))}`

export interface TagSummary {
  name: string
  count: number
}

/** 按篇数降序聚合非空标签，同数按名称排序 */
export function aggregateTags(posts: Post[]): TagSummary[] {
  const map = new Map<string, number>()
  for (const post of posts) {
    const seen = new Set<string>()
    for (const raw of post.data.tags) {
      const name = normalizeTag(raw)
      if (!name || seen.has(name)) continue
      seen.add(name)
      map.set(name, (map.get(name) ?? 0) + 1)
    }
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

export const sortPosts = (posts: Post[]) =>
  [...posts].sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
