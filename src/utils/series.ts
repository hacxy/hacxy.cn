import type { Post } from './posts'
import type { CollectionEntry } from 'astro:content'

import { CONTENT_ROOT } from '../content.config'
import { comparePosts } from './posts'

export type SeriesEntry = CollectionEntry<'series'>

export interface Series {
  /** 系列 id：目录相对内容根的路径，如 `frontend`、`frontend/css` */
  id: string
  /** 展示名：本目录 `_series.json` 的 name，缺失时回退目录名 */
  name: string
  /** 系列内文章（顺序见 sortSeriesPosts） */
  posts: Post[]
}

/** 文章所属系列 id：文章所在目录相对内容根的路径；归属规则见 GLOSSARY 系列（Series） */
export function seriesIdOfPost(post: Post): string | null {
  const { filePath } = post
  const prefix = `${CONTENT_ROOT}/`
  if (!filePath?.startsWith(prefix)) {
    throw new Error(`文章 ${post.id} 的 filePath 不在内容根 ${CONTENT_ROOT} 下：${filePath}`)
  }

  const relative = filePath.slice(prefix.length)
  const slash = relative.lastIndexOf('/')
  return slash === -1 ? null : relative.slice(0, slash)
}

/** 系列内文章排序：按发布日期升序，同日期按文章 id 字典序保证确定性 */
export const sortSeriesPosts = (posts: Post[]) => [...posts].sort(comparePosts('asc'))

/** 解析文章所属系列及其按序排列的文章 */
export function postSeries(post: Post, posts: Post[], seriesEntries: SeriesEntry[]): Series | null {
  const id = seriesIdOfPost(post)
  if (id === null) return null

  const name =
    seriesEntries.find((entry) => entry.id === id)?.data.name ?? id.slice(id.lastIndexOf('/') + 1)
  return {
    id,
    name,
    posts: sortSeriesPosts(posts.filter((item) => seriesIdOfPost(item) === id)),
  }
}
