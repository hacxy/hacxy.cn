import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

/** 内容根，相对项目根（glob `base`）与 `filePath` 前缀共用 */
export const CONTENT_ROOT = 'src/content'

// 仅 E2E 测试构建（E2E_FIXTURES=1）时纳入测试夹具，避免测试内容进入正式站点的文章页、标签页与订阅源
// 此处只读取构建环境变量，避免为测试夹具引入额外的 Node 类型依赖
declare const process: { env: Record<string, string | undefined> }
const fixtureExcludes = process.env.E2E_FIXTURES === '1' ? [] : ['!fixtures.md', '!fixtures/**']

const posts = defineCollection({
  // 匹配内容根下任意深度的 Markdown；glob 加载器不会自动忽略 `_` 前缀，需要显式排除
  loader: glob({
    pattern: ['**/*.md', '!**/_*.md', '!**/_*/**', '!**/_*', ...fixtureExcludes],
    base: `./${CONTENT_ROOT}`,
  }),
  schema: z.object({
    description: z.string().optional(),
    date: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
  }),
})

const series = defineCollection({
  // 放在内容根或任意系列目录下的 `_series.json`；`!**/_*` 不能加，否则根目录的 `_series.json` 也会被排除
  loader: glob({
    pattern: ['**/_series.json', '!**/_*/**', ...fixtureExcludes],
    base: `./${CONTENT_ROOT}`,
    // 内容根的 `_series.json` 得到 id `.`，没有文章能解析到这个 id，等同惰性条目
    generateId: ({ entry }) => entry.replace(/\/?_series\.json$/, '') || '.',
  }),
  schema: z.object({
    name: z
      .string({ error: '_series.json 需要提供字符串字段 name' })
      .min(1, { error: '_series.json 的 name 不能为空' }),
  }),
})

export const collections = { posts, series }
