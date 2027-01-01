import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

/** 正式内容根，相对项目根（glob `base`）与 `filePath` 前缀共用 */
export const CONTENT_ROOT = 'src/content'
/** 端到端测试夹具内容根，仅 E2E 测试构建时纳入，和正式内容分开管理 */
export const FIXTURE_CONTENT_ROOT = 'tests/fixtures/content'

// 仅 E2E 测试构建（E2E_FIXTURES=1）时纳入测试夹具，避免测试内容进入正式站点的文章页、标签页与订阅源
// 此处只读取构建环境变量，避免为测试夹具引入额外的 Node 类型依赖
declare const process: { env: Record<string, string | undefined> }
const contentRoots =
  process.env.E2E_FIXTURES === '1' ? [CONTENT_ROOT, FIXTURE_CONTENT_ROOT] : [CONTENT_ROOT]

/** 把 entry（相对项目根）映射为内容根下的相对路径，作为文章 id 与系列 id 的来源 */
const toContentRelativePath = (entry: string) => {
  const root = contentRoots.find((candidate) => entry.startsWith(`${candidate}/`))
  return root ? entry.slice(root.length + 1) : entry
}

const posts = defineCollection({
  // 匹配内容根下任意深度的 Markdown；glob 加载器不会自动忽略 `_` 前缀，需要显式排除
  // 多个内容根只能用项目根做 glob `base`，因此显式带上内容根前缀
  loader: glob({
    pattern: contentRoots.flatMap((root) => [
      `${root}/**/*.md`,
      `!${root}/**/_*.md`,
      `!${root}/**/_*/**`,
      `!${root}/**/_*`,
    ]),
    base: '.',
    generateId: ({ entry }) => toContentRelativePath(entry).replace(/\.md$/, ''),
  }),
  schema: z.object({
    description: z.string().optional(),
    date: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
  }),
})

const series = defineCollection({
  // 放在内容根或任意系列目录下的 `_series.json`；`!**/_*` 不能加，否则内容根目录的 `_series.json` 也会被排除
  loader: glob({
    pattern: contentRoots.flatMap((root) => [`${root}/**/_series.json`, `!${root}/**/_*/**`]),
    base: '.',
    // 内容根的 `_series.json` 得到 id `.`，没有文章能解析到这个 id，等同惰性条目
    generateId: ({ entry }) => toContentRelativePath(entry).replace(/\/?_series\.json$/, '') || '.',
  }),
  schema: z.object({
    name: z
      .string({ error: '_series.json 需要提供字符串字段 name' })
      .min(1, { error: '_series.json 的 name 不能为空' }),
  }),
})

export const collections = { posts, series }
