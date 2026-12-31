import type { APIContext } from 'astro'

import rss from '@astrojs/rss'
import { getCollection, render } from 'astro:content'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'

import { site } from '../data/site'
import { rewriteFeedHtml } from '../utils/feed-html'
import { postHref, postTitle } from '../utils/posts'
import { sortPosts } from '../utils/tags'

export async function GET(context: APIContext) {
  if (!context.site) {
    throw new Error('astro.config 缺少 site 配置，无法生成 RSS 订阅源绝对链接')
  }

  const siteUrl = context.site
  const posts = sortPosts(await getCollection('blog'))
  const selfUrl = new URL('rss.xml', siteUrl).href
  const container = await AstroContainer.create()

  const items = await Promise.all(
    posts.map(async (post) => {
      const { Content } = await render(post)
      const html = await container.renderToString(Content)

      return {
        title: postTitle(post),
        link: postHref(post),
        description: post.data.description,
        pubDate: post.data.date,
        categories: post.data.tags,
        content: rewriteFeedHtml(html, siteUrl.origin),
      }
    }),
  )

  return rss({
    title: site.title,
    description: site.profile.intro,
    site: siteUrl,
    trailingSlash: false,
    xmlns: {
      atom: 'http://www.w3.org/2005/Atom',
    },
    customData: [
      `<language>${site.language}</language>`,
      `<atom:link href="${selfUrl}" rel="self" type="application/rss+xml" />`,
    ].join(''),
    items,
  })
}
