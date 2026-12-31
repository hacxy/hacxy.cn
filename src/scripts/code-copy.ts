const COPY_LABEL = '复制'
const COPIED_LABEL = '已复制'
const FAILED_LABEL = '复制失败'
const FEEDBACK_DURATION = 2000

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
      // Clipboard API 被拒绝或失败时继续走兼容方案
    }
  }
  return fallbackCopy(text)
}

function enhancePre(pre: HTMLPreElement) {
  if (pre.parentElement?.classList.contains('code-block')) return

  const code = pre.querySelector('code') ?? pre
  const wrapper = document.createElement('div')
  wrapper.className = 'code-block'

  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'code-copy-button'
  button.textContent = COPY_LABEL
  button.setAttribute('aria-label', '复制代码')

  let timer: number | undefined
  const showFeedback = (label: string) => {
    button.textContent = label
    if (timer !== undefined) window.clearTimeout(timer)
    timer = window.setTimeout(() => {
      button.textContent = COPY_LABEL
      timer = undefined
    }, FEEDBACK_DURATION)
  }

  button.addEventListener('click', async () => {
    const ok = await copyText(code.textContent ?? '')
    showFeedback(ok ? COPIED_LABEL : FAILED_LABEL)
  })

  pre.replaceWith(wrapper)
  wrapper.append(pre, button)
}

/** 文章详情页正文渐进增强：为每个代码块注入复制按钮，行内代码不受影响 */
export function initCodeCopy() {
  const prose = document.querySelector('.prose')
  if (!prose) return
  for (const pre of prose.querySelectorAll('pre')) {
    enhancePre(pre)
  }
}
