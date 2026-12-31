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

export const collections = { posts }
