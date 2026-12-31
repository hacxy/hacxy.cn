import type { Post } from './posts'
import type { CollectionEntry } from 'astro:content'

export type SeriesEntry = CollectionEntry<'series'>

export interface Series {
  /** 系列 id：目录相对内容根的路径，如 `frontend`、`frontend/css` */
  id: string
  /** 展示名：本目录 `_series.json` 的 name，缺失时回退目录名 */
  name: string
  /** 系列内文章：发布日期升序，同日期按文章 id 字典序 */
  posts: Post[]
}

/** 文章所属系列 id：最深的包含目录；内容根下的文章不属于任何系列 */
export function seriesIdOfPost(postId: string): string | null {
  const slash = postId.lastIndexOf('/')
  return slash === -1 ? null : postId.slice(0, slash)
}

/** 系列内文章排序：按发布日期升序，同日期按文章 id 字典序保证确定性 */
export const sortSeriesPosts = (posts: Post[]) =>
  [...posts].sort(
    (a, b) =>
      a.data.date.valueOf() - b.data.date.valueOf() || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  )

/**
 * 解析文章所属系列及其按序排列的文章。
 * 归属只由文章 id 推导，不继承祖先目录的 `_series.json`，也不聚合父目录文章。
 */
export function postSeries(post: Post, posts: Post[], seriesEntries: SeriesEntry[]): Series | null {
  const id = seriesIdOfPost(post.id)
  if (id === null) return null

  const name =
    seriesEntries.find((entry) => entry.id === id)?.data.name ?? id.slice(id.lastIndexOf('/') + 1)
  return {
    id,
    name,
    posts: sortSeriesPosts(posts.filter((item) => seriesIdOfPost(item.id) === id)),
  }
}
