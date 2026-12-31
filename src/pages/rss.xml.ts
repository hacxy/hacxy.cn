import type { APIContext } from 'astro'

import rss from '@astrojs/rss'
import { getCollection } from 'astro:content'

import { site } from '../data/site'
import { postHref, postTitle } from '../utils/posts'
import { sortPosts } from '../utils/tags'

export async function GET(context: APIContext) {
  if (!context.site) {
    throw new Error('astro.config 缺少 site 配置，无法生成 RSS 订阅源绝对链接')
  }

  const posts = sortPosts(await getCollection('blog'))
  const selfUrl = new URL('rss.xml', context.site).href

  return rss({
    title: site.title,
    description: site.profile.intro,
    site: context.site,
    trailingSlash: false,
    xmlns: {
      atom: 'http://www.w3.org/2005/Atom',
    },
    customData: [
      `<language>${site.language}</language>`,
      `<atom:link href="${selfUrl}" rel="self" type="application/rss+xml" />`,
    ].join(''),
    items: posts.map((post) => ({
      title: postTitle(post),
      link: postHref(post),
      description: post.data.description,
      pubDate: post.data.date,
      categories: post.data.tags,
    })),
  })
}
