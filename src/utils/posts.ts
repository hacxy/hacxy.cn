import type { CollectionEntry } from 'astro:content'

export type Post = CollectionEntry<'posts'>

/** 文章页地址：`/posts/<id>`，`id` 为文章相对内容根的路径 */
export const postHref = (post: Post) => `/posts/${post.id}`

/**
 * 文章排序比较器：`direction` 为 `asc` 时早发布的在前、`desc` 时新发布的在前；
 * 未填写日期的文章始终排在最后，同日期或同缺日期时以 id 字典序作为确定的次级排序。
 */
export const comparePosts =
  (direction: 'asc' | 'desc') =>
  (a: Post, b: Post): number => {
    const aDate = a.data.date?.valueOf()
    const bDate = b.data.date?.valueOf()
    if (aDate !== undefined && bDate !== undefined) {
      const delta = (aDate - bDate) * (direction === 'asc' ? 1 : -1)
      if (delta) return delta
    } else if (aDate !== bDate) {
      return aDate === undefined ? 1 : -1
    }
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
  }

/** 文章统一排序：按发布日期降序 */
export const sortPosts = (posts: Post[]) => [...posts].sort(comparePosts('desc'))

export interface AdjacentPosts {
  prev?: Post
  next?: Post
}

/**
 * 在全站文章时间线上查找当前文章的相邻文章。
 * 「上一篇」= 更早发布，「下一篇」= 更新发布；当前文章不在集合中时返回空对象。
 */
export function adjacentPosts(posts: Post[], current: Post): AdjacentPosts {
  const ordered = sortPosts(posts)
  const index = ordered.findIndex((post) => post.id === current.id)
  if (index === -1) return {}
  return { prev: ordered[index + 1], next: ordered[index - 1] }
}

/**
 * 读取文章标题：正文开头的一级标题（`# 标题`）。
 * 标题只写在 Markdown 正文里，frontmatter 不再重复声明。
 */
export function postTitle(post: Post): string {
  if (!post.body) {
    throw new Error(`文章 ${post.id} 缺少正文，无法从一级标题读取标题`)
  }

  const firstLine = post.body.split('\n').find((line) => line.trim() !== '') ?? ''
  const match = /^#\s+(.+?)\s*#*\s*$/.exec(firstLine.trim())
  if (!match) {
    throw new Error(`文章 ${post.id} 的正文需要以一级标题（# 标题）开头`)
  }

  return match[1].trim()
}
