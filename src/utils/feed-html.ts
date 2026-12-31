/**
 * 阅读器不共享站点的基准地址，也不该按站内多倍图或懒加载语义重新解释图片：
 * 站内相对地址补上站点 origin，构建期图片属性移除。
 */
const URL_ATTRIBUTES = new Set(['src', 'href', 'poster'])
const DROPPED_ATTRIBUTES = new Set(['srcset', 'loading', 'decoding'])

function isWhitespace(char: string): boolean {
  return /\s/.test(char)
}

function absolutizeUrl(value: string, origin: string): string {
  return value.startsWith('/') && !value.startsWith('//') ? `${origin}${value}` : value
}

function transformTag(tag: string, origin: string): string {
  let index = 1
  while (
    index < tag.length &&
    !isWhitespace(tag[index]) &&
    tag[index] !== '/' &&
    tag[index] !== '>'
  ) {
    index++
  }

  let result = tag.slice(0, index)
  let pendingSpace = ''

  while (index < tag.length) {
    const char = tag[index]

    if (isWhitespace(char)) {
      pendingSpace += char
      index++
      continue
    }

    if (char === '>' || (char === '/' && tag[index + 1] === '>')) {
      return result + pendingSpace + tag.slice(index)
    }

    const nameStart = index
    while (
      index < tag.length &&
      !isWhitespace(tag[index]) &&
      tag[index] !== '=' &&
      tag[index] !== '/' &&
      tag[index] !== '>'
    ) {
      index++
    }

    if (index === nameStart) {
      // 游离的 `/`、`=` 等不构成属性名，原样保留并继续前进，避免死循环。
      result += pendingSpace + char
      pendingSpace = ''
      index++
      continue
    }

    const name = tag.slice(nameStart, index)

    let cursor = index
    while (cursor < tag.length && isWhitespace(tag[cursor])) cursor++

    let quote = ''
    let valueStart = -1
    let valueEnd = -1
    let attributeEnd = index

    if (tag[cursor] === '=') {
      cursor++
      while (cursor < tag.length && isWhitespace(tag[cursor])) cursor++

      if (tag[cursor] === '"' || tag[cursor] === "'") {
        quote = tag[cursor]
        valueStart = cursor + 1
        let end = valueStart
        while (end < tag.length && tag[end] !== quote) end++
        valueEnd = end
        attributeEnd = end + 1
      } else {
        valueStart = cursor
        let end = cursor
        while (end < tag.length && !isWhitespace(tag[end]) && tag[end] !== '>') {
          if (tag[end] === '/' && tag[end + 1] === '>') break
          end++
        }
        valueEnd = end
        attributeEnd = end
      }
    }

    const lowerName = name.toLowerCase()

    if (DROPPED_ATTRIBUTES.has(lowerName)) {
      pendingSpace = ''
      index = attributeEnd
      continue
    }

    if (URL_ATTRIBUTES.has(lowerName) && valueStart !== -1) {
      const value = tag.slice(valueStart, valueEnd)
      const transformed = absolutizeUrl(value, origin)
      if (transformed !== value) {
        const rawValue = quote ? `${transformed}${quote}` : transformed
        result += pendingSpace + tag.slice(nameStart, valueStart) + rawValue
        pendingSpace = ''
        index = attributeEnd
        continue
      }
    }

    result += pendingSpace + tag.slice(nameStart, attributeEnd)
    pendingSpace = ''
    index = attributeEnd
  }

  return result + pendingSpace
}

function findTagEnd(html: string, start: number): number {
  let cursor = start + 1
  let quote = ''

  while (cursor < html.length) {
    const char = html[cursor]
    if (quote) {
      if (char === quote) quote = ''
    } else if (char === '"' || char === "'") {
      quote = char
    } else if (char === '>') {
      return cursor
    }
    cursor++
  }

  return -1
}

function transformTags(html: string, origin: string): string {
  let result = ''
  let index = 0

  while (index < html.length) {
    const start = html.indexOf('<', index)
    if (start === -1) {
      return result + html.slice(index)
    }

    result += html.slice(index, start)

    if (html.startsWith('<!--', start)) {
      const end = html.indexOf('-->', start + 4)
      if (end === -1) {
        return result + html.slice(start)
      }
      result += html.slice(start, end + 3)
      index = end + 3
      continue
    }

    if (!/[a-zA-Z]/.test(html[start + 1] ?? '')) {
      const end = html.indexOf('>', start + 1)
      if (end === -1) {
        return result + html.slice(start)
      }
      result += html.slice(start, end + 1)
      index = end + 1
      continue
    }

    const end = findTagEnd(html, start)
    if (end === -1) {
      return result + html.slice(start)
    }

    result += transformTag(html.slice(start, end + 1), origin)
    index = end + 1
  }

  return result
}

export function rewriteFeedHtml(html: string, origin: string): string {
  return transformTags(html, origin)
}
