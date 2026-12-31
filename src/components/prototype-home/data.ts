// PROTOTYPE 数据：首页三种布局原型共用。占位文案后续按需替换。
export const profile = {
  name: 'Hacxy',
  role: '全栈开发者 · 开源项目作者',
  intro:
    '你好，我是 Hacxy，一名全栈开发者与开源项目作者。这里记录我关于 Web 开发、开源与工具链的思考与实践。',
  email: 'hacxy.js@outlook.com',
  avatar: '/images/avatar.webp',
}

export const social = [
  {
    href: 'https://github.com/hacxy',
    label: 'GitHub',
    handle: '@hacxy',
    icon: 'simple-icons:github',
    external: true,
  },
  {
    href: 'https://space.bilibili.com/589367703',
    label: '哔哩哔哩',
    handle: '开发视频',
    icon: 'simple-icons:bilibili',
    external: true,
  },
  { href: '/rss.xml', label: 'RSS', handle: '订阅更新', icon: 'lucide:rss', external: false },
  {
    href: 'mailto:hacxy.js@outlook.com',
    label: 'Email',
    handle: 'hacxy.js@outlook.com',
    icon: 'lucide:mail',
    external: false,
  },
]

export const nowItems = [
  { label: '正在做', value: '持续打磨个人站点与开发者工具' },
  { label: '正在学', value: 'Astro、本地优先软件与前端工程化' },
  { label: '正在写', value: '把踩过的坑整理成文章发在这里' },
]

export const lanes = [
  {
    label: '开源项目',
    desc: '在 GitHub 上维护和参与的开源项目与实验',
    href: 'https://github.com/hacxy',
    icon: 'lucide:code-2',
  },
  {
    label: '视频分享',
    desc: '在哔哩哔哩分享开发日常与技术实践',
    href: 'https://space.bilibili.com/589367703',
    icon: 'lucide:play-circle',
  },
  {
    label: '关于本站',
    desc: 'Astro 静态构建 · 零 JS · 黑白灰极简阅读体验',
    href: '/about',
    icon: 'lucide:feather',
  },
]

export const siteMeta = [
  { label: '构建', value: 'Astro' },
  { label: '主题', value: '暗色 · 黑白灰' },
  { label: '更新', value: '不定期' },
]

export const fmtDate = (date: Date) => date.toISOString().slice(0, 10)
