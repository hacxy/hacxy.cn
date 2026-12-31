import type { Post } from './posts'
import type { CollectionEntry } from 'astro:content'

import { CONTENT_ROOT } from '../content.config'
import { comparePosts } from './posts'

export type SeriesEntry = CollectionEntry<'series'>

export interface SeriesTreeNode {
  /** 系列 id：目录相对内容根的路径，如 `frontend`、`frontend/css` */
  id: string
  /** 展示名：本目录 `_series.json` 的 name，缺失时回退目录名，不向上继承 */
  name: string
  /** 本目录直接包含的文章（顺序见 sortSeriesPosts） */
  posts: Post[]
  /** 子文件夹，按目录标识字典序升序 */
  children: SeriesTreeNode[]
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

/** 系列展示名：本目录 `_series.json` 的 name，缺失时回退目录名 */
function seriesName(id: string, seriesEntries: SeriesEntry[]): string {
  return (
    seriesEntries.find((entry) => entry.id === id)?.data.name ?? id.slice(id.lastIndexOf('/') + 1)
  )
}

/** 递归组装以 `id` 为根的目录子树：本目录直接文章与子文件夹同层，子文件夹按目录标识字典序升序 */
function buildSeriesTree(id: string, posts: Post[], seriesEntries: SeriesEntry[]): SeriesTreeNode {
  const prefix = `${id}/`
  const ownPosts: Post[] = []
  const childIds = new Set<string>()

  for (const post of posts) {
    const postSeriesId = seriesIdOfPost(post)
    if (postSeriesId === null) continue
    if (postSeriesId === id) {
      ownPosts.push(post)
    } else if (postSeriesId.startsWith(prefix)) {
      const firstSegment = postSeriesId.slice(prefix.length).split('/')[0]
      childIds.add(`${prefix}${firstSegment}`)
    }
  }

  return {
    id,
    name: seriesName(id, seriesEntries),
    posts: sortSeriesPosts(ownPosts),
    children: [...childIds].sort().map((childId) => buildSeriesTree(childId, posts, seriesEntries)),
  }
}

/**
 * 当前文章的系列目录树：以文章所属系列 id 的首段（顶层目录）为根，
 * 根目录直接文章与子文件夹递归组装；内容根下的文章无系列，不生成树。
 */
export function postSeriesTree(
  post: Post,
  posts: Post[],
  seriesEntries: SeriesEntry[],
): SeriesTreeNode | null {
  const id = seriesIdOfPost(post)
  if (id === null) return null

  const rootId = id.split('/')[0]
  return buildSeriesTree(rootId, posts, seriesEntries)
}
