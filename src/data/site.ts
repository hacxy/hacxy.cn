import { z } from 'astro/zod'

const profileSchema = z.object({
  name: z.string().nonempty(),
  role: z.string().nonempty(),
  intro: z.string().nonempty(),
  avatar: z.string().nonempty(),
})

const contactSchema = z.object({
  href: z.string().nonempty(),
  label: z.string().nonempty(),
  icon: z.string().nonempty(),
})

const siteSchema = z.object({
  profile: profileSchema,
  contacts: z.array(contactSchema).nonempty(),
})

const rawSite = siteSchema.parse({
  profile: {
    name: 'Hacxy',
    role: '全栈开发者 · 开源项目作者',
    intro:
      '你好，我是 Hacxy，一名全栈开发者与开源项目作者。这里记录我关于 Web 开发、开源与工具链的思考与实践。',
    avatar: '/images/avatar.webp',
  },
  contacts: [
    {
      href: 'https://github.com/hacxy',
      label: 'GitHub',
      icon: 'simple-icons:github',
    },
    {
      href: 'https://space.bilibili.com/589367703',
      label: '哔哩哔哩',
      icon: 'simple-icons:bilibili',
    },
    { href: '/rss.xml', label: 'RSS', icon: 'lucide:rss' },
    {
      href: 'mailto:hacxy.js@outlook.com',
      label: 'Email',
      icon: 'lucide:mail',
    },
  ],
})

export const site = {
  profile: rawSite.profile,
  contacts: rawSite.contacts.map((contact) => ({
    ...contact,
    external: contact.href.startsWith('http'),
  })),
}

export type Profile = z.infer<typeof profileSchema>
export type Contact = (typeof site)['contacts'][number]
