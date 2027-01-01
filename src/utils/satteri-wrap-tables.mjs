/**
 * 给 Markdown 表格套一层滚动容器 `<div class="table-scroll">`。
 * 宽表在窄屏上由容器横向滚动，而不是撑宽整个正文；正文主题按容器做圆角卡片样式。
 */
export const wrapTables = {
  name: 'wrap-tables',
  element: {
    filter: ['table'],
    visit(node, ctx) {
      const parent = ctx.parent(node)
      if (parent?.type === 'element' && parent.tagName === 'div') {
        const className = parent.properties?.className
        const classes = Array.isArray(className) ? className : [className]
        if (classes.includes('table-scroll')) return
      }

      ctx.wrapNode(node, {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-scroll'] },
        children: [],
      })
    },
  },
}
