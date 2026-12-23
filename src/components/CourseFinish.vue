<script setup>
import { computed } from 'vue'
import { parts, findTopic, topicKey, SOURCE_URL } from '../data/curriculum.js'
import { useProgress } from '../composables/useProgress.js'

const progress = useProgress()
const remaining = computed(() =>
  parts.flatMap((p) => p.topics.filter((t) => !progress.isDone(p.id, t.id)).map((t) => topicKey(p.id, t.id)))
)
const next = computed(() => (remaining.value.length ? findTopic(remaining.value[0]) : null))
</script>

<!-- End of the last part: congratulates only when every topic is really done. -->
<template>
  <section aria-labelledby="finish-title" class="mt-14 overflow-hidden rounded-2xl bg-mod text-alpha">
    <div class="grid gap-8 px-6 py-10 sm:px-12 sm:py-14 md:grid-cols-[1fr_auto] md:items-center">
      <div>
        <h2 id="finish-title" class="text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
          {{ next ? `완료하지 않은 주제가 ${remaining.length}개 있습니다` : '모든 주제를 완료했습니다' }}
        </h2>
        <p class="mt-4 max-w-measure text-lg leading-relaxed text-mod-legend">
          {{ next
            ? `다음 주제는 Part ${next.part.n}의 ‘${next.topic.title}’입니다. 배운 내용은 설정 파일로 만들어 바로 적용할 수 있습니다.`
            : '이제 저장소에 맞는 설정 파일을 만들어 팀과 함께 사용해 보세요.' }}
        </p>
      </div>
      <div class="flex flex-col gap-4 sm:flex-row md:flex-col">
        <router-link v-if="next" :to="next.to" class="key key-enter min-h-[56px] px-6 text-base font-bold">남은 주제 학습하기</router-link>
        <router-link to="/starter" class="key min-h-[52px] px-6 text-base" :class="{ 'key-enter font-bold': !next }">설정 만들기</router-link>
        <a :href="SOURCE_URL" target="_blank" rel="noopener" class="key min-h-[52px] px-6 text-base">원본 블로그 방문</a>
      </div>
    </div>
  </section>
</template>
