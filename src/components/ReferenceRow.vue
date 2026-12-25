<script setup>
import { computed } from 'vue'
import { findTopic } from '../data/curriculum.js'
import { docsUrl } from '../data/officialDocs.js'
import { useCopy } from '../composables/useCopy.js'

const props = defineProps({ entry: { type: Object, required: true } })

const { status, copy } = useCopy()
const lesson = computed(() => (props.entry.topic ? findTopic(props.entry.topic) : null))
// A key is pressed, not pasted, so only its example (if any) is worth copying.
const copyable = computed(() => props.entry.example || (props.entry.kind === 'key' ? '' : props.entry.term))
</script>

<template>
  <li class="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 border-t border-case-line py-5 first:border-t-0 lg:gap-x-8 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_auto]">
    <h3 class="font-mono text-base font-semibold leading-relaxed text-ink [overflow-wrap:anywhere]">
      {{ entry.term }}<span v-if="entry.alias" class="font-normal text-ink-mute">, {{ entry.alias }}</span>
    </h3>
    <div class="lg:col-start-3 lg:row-start-1 lg:w-24 lg:text-right">
      <button v-if="copyable" type="button" class="key min-h-[44px] px-4 text-sm [--travel:2px]" :class="{ 'key-mod is-pressed': status === 'copied' }" :aria-label="`${entry.term} 복사`" @click="copy(copyable)">
        {{ status === 'copied' ? '복사됨' : '복사' }}
      </button>
      <span class="sr-only" aria-live="polite">{{ status === 'copied' ? '클립보드에 복사했습니다' : status === 'failed' ? '복사하지 못했습니다' : '' }}</span>
    </div>
    <div class="col-span-2 min-w-0 lg:col-span-1 lg:col-start-2 lg:row-start-1">
      <p class="max-w-measure text-base leading-relaxed text-ink-soft">{{ entry.desc }}</p>
      <code v-if="entry.example" class="mt-3 block w-fit max-w-full whitespace-pre-wrap rounded-[10px] bg-mod px-3.5 py-2.5 text-sm leading-relaxed text-[#EEF2FA] [overflow-wrap:anywhere]">{{ entry.example }}</code>
      <p class="mt-1 flex flex-wrap gap-x-5 text-sm">
        <router-link v-if="lesson" :to="lesson.to" class="text-link">Part {{ lesson.part.n }}: {{ lesson.topic.title }}</router-link>
        <a :href="docsUrl(entry.doc)" target="_blank" rel="noopener" class="text-link" :aria-label="`${entry.term} 공식 문서 (새 창)`">공식 문서</a>
      </p>
      <p v-if="status === 'failed'" class="mt-1 text-sm font-semibold text-ink">브라우저가 클립보드 접근을 막았습니다. 내용을 선택해서 직접 복사하세요.</p>
    </div>
  </li>
</template>
