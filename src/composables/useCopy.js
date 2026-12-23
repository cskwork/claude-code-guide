import { onBeforeUnmount, ref } from 'vue'
import { copyText } from './copyText.js'

// Copy with visible feedback: status is 'idle', 'copied' (2 s) or 'failed' (6 s).
export function useCopy() {
  const status = ref('idle')
  let timer

  async function copy(text) {
    clearTimeout(timer)
    const ok = await copyText(text)
    clearTimeout(timer) // a second click may have finished while this one was waiting
    status.value = ok ? 'copied' : 'failed'
    timer = setTimeout(() => (status.value = 'idle'), ok ? 2000 : 6000)
    return ok
  }

  onBeforeUnmount(() => clearTimeout(timer))
  return { status, copy }
}
