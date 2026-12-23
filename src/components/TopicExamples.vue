<script setup>
import { TOPIC_EXAMPLES } from '../data/examples.js'
import { DOCS_CHECKED_ON, docsUrl } from '../data/officialDocs.js'
import CodeBlock from './CodeBlock.vue'

const props = defineProps({
  topic: { type: String, required: true } // "part/topic"
})

const { docs, examples } = TOPIC_EXAMPLES[props.topic]
</script>

<template>
  <div>
    <h3 class="section-title">따라 하기</h3>
    <div class="space-y-5">
      <CodeBlock v-for="ex in examples" :key="ex.label" :code="ex.code" :label="ex.label" :kind="ex.kind" :file="ex.file" />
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
