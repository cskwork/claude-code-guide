<script setup>
import TopicHead from './TopicHead.vue'
import TopicExamples from './TopicExamples.vue'

defineProps({
  topic: { type: String, required: true }, // "part/topic"
  title: { type: String, required: true },
  sub: { type: String, required: true }
})
</script>

<!-- One topic: the idea in the default slot, copy-ready examples beside it on wide screens. -->
<template>
  <div>
    <TopicHead :title="title" :sub="sub" />
    <div class="grid gap-12 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] xl:gap-16">
      <div class="min-w-0"><slot /></div>
      <TopicExamples :topic="topic" class="min-w-0" />
    </div>
  </div>
</template>
