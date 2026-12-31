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
    role: '开源项目作者 · 视频内容创作者',
    intro:
      'Hi👋，我是 Hacxy，一名热爱创作的开源项目作者，同时我也会分享一些 AI 工具使用经验和开发经验相关的视频。',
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
  title: `${rawSite.profile.name} 的个人站点`,
  language: 'zh-CN',
  profile: rawSite.profile,
  contacts: rawSite.contacts.map((contact) => ({
    ...contact,
    external: contact.href.startsWith('http'),
  })),
}

export type Profile = z.infer<typeof profileSchema>
export type Contact = (typeof site)['contacts'][number]
