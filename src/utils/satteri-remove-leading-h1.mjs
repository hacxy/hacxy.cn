/**
 * 移除 Markdown 文档开头的一级标题。
 * 文章标题由正文的一级标题提供（见 src/utils/posts.ts 的 postTitle），
 * 文章页已经用 Astro 渲染了标题，正文里再渲染一遍就会重复。
 */
export const removeLeadingH1 = {
  name: 'remove-leading-h1',
  element: {
    filter: ['h1'],
    visit(node, ctx) {
      const parent = ctx.parent(node)
      if (!parent || parent.type !== 'root') return

      const index = ctx.indexOf(node)
      if (index === undefined) return
      if (index === 0) {
        ctx.removeNode(node)
      }
    },
  },
}
