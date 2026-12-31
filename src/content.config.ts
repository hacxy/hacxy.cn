import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const posts = defineCollection({
  // 匹配内容根下任意深度的 Markdown；glob 加载器不会自动忽略 `_` 前缀，需要显式排除
  loader: glob({
    pattern: ['**/*.md', '!**/_*.md', '!**/_*/**', '!**/_*'],
    base: './src/content',
  }),
  schema: z.object({
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
  }),
})

const series = defineCollection({
  // 放在内容根或任意系列目录下的 `_series.json`；不要加 `!**/_*`，否则连根目录文件也会被排除
  loader: glob({
    pattern: ['**/_series.json', '!**/_*/**'],
    base: './src/content',
    // 系列 id 即元数据文件所在目录相对内容根的路径（如 `frontend`、`frontend/css`）
    generateId: ({ entry }) => entry.replace(/\/?_series\.json$/, '') || '.',
  }),
  schema: z.object({
    name: z
      .string({ error: '_series.json 需要提供字符串字段 name' })
      .min(1, { error: '_series.json 的 name 不能为空' }),
  }),
})

export const collections = { posts, series }
