import type { CollectionEntry } from 'astro:content'

export type Post = CollectionEntry<'blog'>

/** 文章页地址：`/posts/<slug>` */
export const postHref = (post: Post) => `/posts/${post.id}`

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
