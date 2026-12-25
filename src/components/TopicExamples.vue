<script setup>
import { computed } from 'vue'
import { TOPIC_EXAMPLES } from '../data/examples.js'
import { DOCS_CHECKED_ON, docsUrl } from '../data/officialDocs.js'
import { STACKS } from '../domain/starterKit.js'
import { useStarterChoices } from '../composables/useStarterChoices.js'
import CodeBlock from './CodeBlock.vue'

const props = defineProps({
  topic: { type: String, required: true } // "part/topic"
})

const { docs, examples, examplesFor } = TOPIC_EXAMPLES[props.topic]
// The same stack choice as in 설정 만들기, so the reader picks it once.
const choices = examplesFor ? useStarterChoices() : null
const stack = computed(() => choices && STACKS.find((s) => s.id === choices.stack))
const shown = computed(() => (examplesFor ? examplesFor(choices.stack) : examples))
</script>

<template>
  <div>
    <h3 class="section-title">따라 하기</h3>
    <div v-if="stack" class="mb-6">
      <p class="font-semibold text-ink">내 기술 스택을 고르세요</p>
      <div class="mt-3 flex flex-wrap gap-3" role="group" aria-label="기술 스택">
        <button v-for="s in STACKS" :key="s.id" type="button" class="key px-4 text-sm" :class="{ 'key-mod': s.id === choices.stack }" :aria-pressed="s.id === choices.stack" @click="choices.stack = s.id">{{ s.label }}</button>
      </div>
      <p class="mt-4 max-w-measure text-base leading-relaxed text-ink-soft">
        Claude가 작업을 끝내기 전에 <code class="inline-code">{{ stack.test }}</code>를 실행하는 설정입니다.
        파일 세 개가 한 세트이므로 모두 만들어야 동작합니다. <code class="inline-code">jq</code>를 먼저 설치하세요. {{ stack.formatNote }}
      </p>
      <router-link :to="{ path: '/starter', query: { stack: stack.id, on: 'protect,format,verify' } }" class="key mt-4 min-h-[48px] px-5 text-base">
        {{ stack.label }}용 파일 한 번에 만들기
        <svg aria-hidden="true" viewBox="0 0 16 16" class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
      </router-link>
      <p class="mt-4 max-w-measure text-base leading-relaxed text-ink-soft">
        이 버튼은 3번 스크립트 대신 권한 규칙으로 <code class="inline-code">.env</code>와 <code class="inline-code">secrets</code> 폴더를 막습니다. <code class="inline-code">.git</code> 폴더도 막으려면 아래 1번의 <code class="inline-code">PreToolUse</code> 항목과 3번 파일을 직접 추가하세요.
      </p>
    </div>
    <div class="space-y-5">
      <CodeBlock v-for="ex in shown" :key="ex.label" :code="ex.code" :label="ex.label" :kind="ex.kind" :file="ex.file" />
    </div>
    <p class="mt-5 flex flex-wrap items-center gap-x-5 text-sm text-ink-mute">
      <span>{{ DOCS_CHECKED_ON }}에 공식 문서와 대조했습니다.</span>
      <a
        v-for="d in docs"
        :key="d.title"
        :href="d.url || docsUrl(d.page)"
        target="_blank"
        rel="noopener"
        class="text-link"
      >{{ d.title }}</a>
    </p>
  </div>
</template>
