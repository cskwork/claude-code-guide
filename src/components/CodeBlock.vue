<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useCopy } from '../composables/useCopy.js'

const props = defineProps({
  code: { type: String, required: true },
  label: { type: String, required: true },
  // Where the text goes: 'shell' (terminal), 'prompt' (Claude Code input) or 'file'
  kind: { type: String, default: 'shell' },
  file: { type: String, default: '' },
  // { from, to }: lines to point out, 0-based
  marks: { type: Object, default: null }
})

const DESTINATION = { shell: '터미널', prompt: 'Claude에 입력' }
const destination = computed(() => props.file || DESTINATION[props.kind])
// Only scripts and YAML use "#" for comments; in Markdown it is a heading.
const hashComments = computed(() => props.kind === 'file' && /\.(sh|ya?ml)$/.test(props.file))

const { status, copy: copyToClipboard } = useCopy()
const pre = ref(null)

const lines = computed(() =>
  props.code.split('\n').map((text, i) => ({
    text,
    comment: hashComments.value && /^\s*#(?!!)/.test(text),
    marked: Boolean(props.marks && i >= props.marks.from && i <= props.marks.to),
    // A wrapped line continues a little to the right of where it started.
    hang: props.kind === 'prompt' ? 0 : Math.min(text.search(/\S|$/) + 2, 14)
  }))
)

// Bring the first marked line into view inside the code area, without moving the page.
async function showMarks() {
  if (!props.marks) return
  await nextTick()
  const line = pre.value?.querySelector('[data-marked]')
  if (line) pre.value.scrollTop += line.getBoundingClientRect().top - pre.value.getBoundingClientRect().top - 40
}
onMounted(showMarks)
watch(() => props.marks, showMarks)

function selectCode() {
  const el = pre.value
  if (!el || typeof window === 'undefined') return
  const range = document.createRange()
  range.selectNodeContents(el)
  const sel = window.getSelection()
  sel.removeAllRanges()
  sel.addRange(range)
}

async function copy() {
  if (!(await copyToClipboard(props.code))) selectCode()
}
</script>

<template>
  <figure class="code-block overflow-hidden rounded-2xl bg-mod text-mod-legend">
    <figcaption class="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
      <span class="flex min-w-0 items-start gap-2.5 text-sm">
        <svg aria-hidden="true" viewBox="0 0 16 16" class="mt-0.5 h-4 w-4 shrink-0 text-enter" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <path v-if="kind === 'shell'" d="M3 4.5 6.5 8 3 11.5M8.5 12h4.5" />
          <path v-else-if="kind === 'prompt'" d="M2.5 3.5h11v7.5H7L4 13.5V11H2.5z" />
          <path v-else d="M4 2h5l3 3v9H4zM9 2v3h3" />
        </svg>
        <span class="min-w-0">
          <span class="block font-semibold text-alpha">{{ label }}</span>
          <!-- A long path breaks after a slash, not inside a file name. -->
          <span class="block text-mod-legend [overflow-wrap:anywhere]" :class="{ 'font-mono text-[0.8125rem]': file }"><template v-for="(piece, i) in destination.split(/(?<=\/)/)" :key="i">{{ piece }}<wbr /></template></span>
        </span>
      </span>
      <span class="flex shrink-0 items-center gap-2">
        <slot name="actions" />
        <button
          type="button"
          class="key min-h-[44px] shrink-0 sm:min-w-[5.5rem] px-3 text-sm"
          :class="status === 'copied' ? 'is-pressed' : 'key-mod !bg-mod-soft'"
          :aria-label="`${label} 복사`"
          @click="copy"
        >
          <svg v-if="status !== 'copied'" aria-hidden="true" viewBox="0 0 16 16" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="5" width="8.5" height="8.5" rx="1.5" /><path d="M10.5 5V3.5A1.5 1.5 0 0 0 9 2H3.5A1.5 1.5 0 0 0 2 3.5V9a1.5 1.5 0 0 0 1.5 1.5H5" /></svg>
          <svg v-else aria-hidden="true" viewBox="0 0 16 16" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 8.5 3 3 7-7" /></svg>
          <span>{{ status === 'copied' ? '복사됨' : '복사' }}</span>
        </button>
      </span>
    </figcaption>
    <pre
      ref="pre"
      class="whitespace-pre-wrap py-5 text-sm leading-[1.75] [overflow-wrap:anywhere]"
      tabindex="0"
      :aria-label="label"
    ><code><span
      v-for="(line, i) in lines"
      :key="i"
      class="block min-h-[1.75em] px-4 sm:px-5"
      :class="[line.comment ? 'text-[#8E9BBA]' : 'text-[#EEF2FA]', { 'bg-white/[0.12]': line.marked }]"
      :data-marked="line.marked || undefined"
    ><span class="block" :style="line.hang ? { paddingLeft: `${line.hang}ch`, textIndent: `-${line.hang}ch` } : undefined">{{ line.text }}</span></span></code></pre>
    <p class="sr-only" aria-live="polite">{{ status === 'copied' ? '클립보드에 복사했습니다' : status === 'failed' ? '복사하지 못했습니다. 코드를 선택해 두었으니 직접 복사하세요.' : '' }}</p>
    <p v-if="status === 'failed'" class="border-t border-white/10 px-4 py-3 text-sm text-enter sm:px-5">
      브라우저가 클립보드 접근을 막았습니다. 코드를 선택해 두었으니 <kbd class="font-mono">Ctrl/⌘ + C</kbd>로 직접 복사하세요.
    </p>
  </figure>
</template>

<style scoped>
.code-block pre {
  tab-size: 2;
  scrollbar-color: #3a4768 transparent;
}
.code-block pre::selection,
.code-block pre *::selection {
  background: var(--enter);
  color: var(--mod);
}
.code-block pre:focus-visible {
  outline-offset: -3px;
  outline-color: var(--enter);
}
</style>
