import { satteri } from '@astrojs/markdown-satteri'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import icon from 'astro-icon'
import { defineConfig } from 'astro/config'

import { removeLeadingH1 } from './src/utils/satteri-remove-leading-h1.mjs'
import { wrapTables } from './src/utils/satteri-wrap-tables.mjs'

export default defineConfig({
  site: 'https://hacxy.cn',
  integrations: [react(), sitemap(), icon()],
  markdown: {
    processor: satteri({ hastPlugins: [removeLeadingH1, wrapTables] }),
  },
})
