const COPY_LABEL = '复制'
const COPIED_LABEL = '已复制'
const FAILED_LABEL = '复制失败'
const FEEDBACK_DURATION = 2000

let nextCodeBlockId = 0

/** 兼容方案：隐藏 textarea + execCommand('copy')，用于 Clipboard API 不可用或被拒绝时 */
function fallbackCopy(text: string): boolean {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.setAttribute('aria-hidden', 'true')
  textarea.style.position = 'fixed'
  textarea.style.top = '0'
  textarea.style.left = '-9999px'
  textarea.style.opacity = '0'
  document.body.append(textarea)

  const previousFocus = document.activeElement
  let copied = false
  try {
    textarea.focus()
    textarea.select()
    textarea.setSelectionRange(0, text.length)
    copied = document.execCommand('copy')
  } catch {
    copied = false
  } finally {
    textarea.remove()
    if (previousFocus instanceof HTMLElement) previousFocus.focus()
  }
  return copied
}

async function copyText(text: string): Promise<boolean> {
  const clipboard = navigator.clipboard
  if (clipboard && typeof clipboard.writeText === 'function') {
    try {
      await clipboard.writeText(text)
      return true
    } catch {
      return fallbackCopy(text)
    }
  }
  return fallbackCopy(text)
}

function enhancePre(pre: HTMLPreElement) {
  if (pre.parentElement?.classList.contains('code-block')) return

  const code = pre.querySelector('code') ?? pre
  const wrapper = document.createElement('div')
  wrapper.className = 'code-block'
  // 把 fence 的语言标记提到外层，样式据此渲染代码块标题栏
  if (pre.dataset.language) wrapper.dataset.language = pre.dataset.language

  const contextId = `code-copy-context-${nextCodeBlockId++}`
  const context = document.createElement('span')
  context.className = 'code-copy-context'
  context.id = contextId
  context.textContent = '复制代码'

  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'code-copy-button'
  button.textContent = COPY_LABEL
  button.setAttribute('aria-describedby', contextId)

  const status = document.createElement('span')
  status.className = 'code-copy-status'
  status.setAttribute('role', 'status')
  status.setAttribute('aria-live', 'polite')
  status.setAttribute('aria-atomic', 'true')

  let timer: number | undefined
  const showFeedback = (label: string) => {
    button.textContent = label
    status.textContent = label
    if (timer !== undefined) window.clearTimeout(timer)
    timer = window.setTimeout(() => {
      button.textContent = COPY_LABEL
      status.textContent = ''
      timer = undefined
    }, FEEDBACK_DURATION)
  }

  button.addEventListener('click', async () => {
    const ok = await copyText(code.textContent ?? '')
    showFeedback(ok ? COPIED_LABEL : FAILED_LABEL)
  })

  pre.replaceWith(wrapper)
  wrapper.append(pre, button, context, status)
}

/** 文章详情页正文渐进增强：为每个代码块注入复制按钮 */
export function initCodeCopy() {
  const prose = document.querySelector<HTMLElement>('.prose')
  if (!prose || prose.dataset.codeCopyReady === 'true') return
  prose.dataset.codeCopyReady = 'true'
  for (const pre of prose.querySelectorAll('pre')) {
    enhancePre(pre)
  }
}
