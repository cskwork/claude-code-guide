<script setup>
import { ref } from 'vue'
import { BENEFITS, PILOT, PILOT_OPTIONS, RISKS, adoptSummary } from '../data/adopt.js'
import { findTopic, SOURCE_URL } from '../data/curriculum.js'
import { DOCS_CHECKED_ON, docsUrl } from '../data/officialDocs.js'
import { useCopy } from '../composables/useCopy.js'

const DOC_TITLES = {
  overview: '개요',
  memory: '프로젝트 지침',
  'data-usage': '데이터 사용',
  costs: '비용 관리',
  security: '보안',
  'permission-modes': '권한 모드'
}

const summary = adoptSummary(window.location.origin + '/adopt')
const { status, copy } = useCopy()
const showText = ref(false)
async function copySummary() {
  if (!(await copy(summary))) showText.value = true
}
</script>

<template>
  <div class="px-4 pb-24 pt-10 sm:px-6 lg:px-8 lg:pt-14">
    <header class="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
      <div>
        <h1 class="page-title">팀 도입 검토</h1>
        <p class="mt-4 max-w-measure text-lg leading-relaxed text-ink-soft">
          Claude Code는 터미널에서 코드를 읽고 고치는 AI 개발 도구입니다. 팀에 들이기 전에 볼 장점 세 가지와 위험 세 가지를 공식 문서를 근거로 정리했습니다.
        </p>
      </div>
      <div>
        <button type="button" class="key key-mod min-h-[52px] px-6 text-base" @click="copySummary">
          <svg v-if="status === 'copied'" aria-hidden="true" viewBox="0 0 16 16" class="h-4 w-4 text-enter" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 8.5 3 3 7-7" /></svg>
          {{ status === 'copied' ? '요약을 복사했습니다' : '회의용 요약 복사' }}
        </button>
        <p class="sr-only" role="status">{{ status === 'copied' ? '클립보드에 복사했습니다' : '' }}</p>
      </div>
    </header>

    <section v-if="showText" class="sheet mt-6 px-5 py-6 sm:px-10">
      <p class="font-semibold text-ink">브라우저가 클립보드 접근을 막았습니다. 아래 내용을 선택해서 직접 복사하세요.</p>
      <pre class="mt-4 whitespace-pre-wrap font-sans text-base leading-relaxed text-ink-soft">{{ summary }}</pre>
    </section>

    <section aria-labelledby="benefits-title" class="sheet mt-10 px-5 py-8 sm:px-10 sm:py-10">
      <h2 id="benefits-title" class="text-[1.75rem] font-bold tracking-[-0.02em] text-ink sm:text-[2.125rem]">좋은 점</h2>
      <ul class="mt-4">
        <li v-for="b in BENEFITS" :id="b.id" :key="b.id" class="row lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
          <h3 class="text-xl font-bold leading-snug tracking-[-0.01em] text-ink">{{ b.title }}</h3>
          <div>
            <p class="max-w-measure text-[1.0625rem] leading-relaxed text-ink-soft">{{ b.body }}</p>
            <p class="mt-1 flex flex-wrap gap-x-5 text-sm">
              <router-link :to="findTopic(b.topic).to" class="text-link">하는 방법: {{ findTopic(b.topic).topic.title }}</router-link>
              <a v-for="d in b.docs" :key="d" :href="docsUrl(d)" target="_blank" rel="noopener" class="text-link">공식 문서: {{ DOC_TITLES[d] }}</a>
            </p>
          </div>
        </li>
      </ul>
      <p class="mt-2 max-w-measure text-base leading-relaxed text-ink-mute">
        홈의 ‘생산성 5배’는 <a :href="SOURCE_URL" target="_blank" rel="noopener" class="font-semibold text-ink underline decoration-ink-mute/50">원본 블로그</a>의 표현이며 측정한 값이 아닙니다. 회의에서 근거로 쓰지 마세요.
      </p>
    </section>

    <section aria-labelledby="risks-title" class="sheet mt-8 px-5 py-8 sm:px-10 sm:py-10">
      <h2 id="risks-title" class="text-[1.75rem] font-bold tracking-[-0.02em] text-ink sm:text-[2.125rem]">위험과 줄이는 방법</h2>
      <ul class="mt-4">
        <li v-for="r in RISKS" :id="r.id" :key="r.id" class="row lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
          <h3 class="text-xl font-bold leading-snug tracking-[-0.01em] text-ink">{{ r.title }}</h3>
          <div>
            <p class="max-w-measure text-[1.0625rem] leading-relaxed text-ink-soft">{{ r.body }}</p>
            <div class="mt-4 flex flex-col gap-3 rounded-xl bg-case px-5 py-4 sm:flex-row sm:items-start sm:gap-4">
              <h4 class="key key-mod min-h-[30px] shrink-0 self-start px-2.5 text-sm [--travel:2px]">줄이는 방법</h4>
              <p class="text-[1.0625rem] font-semibold leading-relaxed text-ink">{{ r.reduce }}</p>
            </div>
            <p class="mt-1 flex flex-wrap gap-x-5 text-sm">
              <a v-for="d in r.docs" :key="d" :href="docsUrl(d)" target="_blank" rel="noopener" class="text-link">공식 문서: {{ DOC_TITLES[d] }}</a>
            </p>
          </div>
        </li>
      </ul>
    </section>

    <section aria-labelledby="pilot-title" class="mt-14">
      <h2 id="pilot-title" class="text-3xl font-extrabold tracking-[-0.03em] text-ink">작게 시작하는 순서</h2>
      <ol class="mt-6 grid gap-8 lg:grid-cols-3">
        <li v-for="(p, i) in PILOT" :key="p.title">
          <h3 class="flex items-center gap-2.5 text-lg font-bold text-ink"><span class="key key-mod legend h-8 w-8 shrink-0 text-enter [--travel:2px]">{{ i + 1 }}</span>{{ p.title }}</h3>
          <p class="mt-3 text-base leading-relaxed text-ink-soft">{{ p.body }}</p>
        </li>
      </ol>
      <router-link :to="{ path: '/starter', query: { on: PILOT_OPTIONS } }" class="key key-enter mt-8 min-h-[56px] px-6 text-base font-bold">
        저장소에 넣을 설정 만들기
        <svg aria-hidden="true" viewBox="0 0 20 20" class="h-5 w-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4v6a2 2 0 0 1-2 2H4m3-3-3 3 3 3" /></svg>
      </router-link>
      <p class="mt-8 max-w-measure text-sm leading-relaxed text-ink-mute">
        {{ DOCS_CHECKED_ON }}에 공식 문서와 대조했습니다. 요금과 데이터 정책은 바뀔 수 있으니 계약하기 전에 공식 문서를 다시 확인하세요. 시작 순서는 이 사이트의 제안입니다.
      </p>
    </section>
  </div>
</template>

<style scoped>
.row {
  @apply grid gap-x-10 gap-y-3 border-t border-case-line py-7;
  scroll-margin-top: 5.5rem;
}
</style>
