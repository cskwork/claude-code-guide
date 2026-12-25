<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { parts, resumeTopic, SOURCE_URL } from '../data/curriculum.js'
import { exampleCount } from '../data/examples.js'
import { INSTALLERS, defaultInstaller } from '../data/install.js'
import { DOCS_CHECKED_ON, docsUrl } from '../data/officialDocs.js'
import { REFERENCE } from '../data/reference.js'
import { STACKS } from '../domain/starterKit.js'
import { useProgress } from '../composables/useProgress.js'
import CodeBlock from '../components/CodeBlock.vue'

const router = useRouter()
const progress = useProgress()

const installer = ref(defaultInstaller(navigator.userAgent))
const installCommand = computed(() => INSTALLERS.find((i) => i.id === installer.value).code)

const search = ref('')
function openReference() {
  const q = search.value.trim()
  router.push({ path: '/reference', query: q ? { q } : {} })
}

const resume = computed(() => {
  const found = resumeTopic(progress.state)
  return found && { to: found.to, label: `Part ${found.part.n} · ${found.topic.title}` }
})
const firstLesson = parts[0].topics[0]

// Scrolls even when the address already ends in #start.
async function toStart() {
  await router.push('/#start')
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById('start').scrollIntoView({ behavior: still ? 'auto' : 'smooth' })
}

const hasProgress = computed(() => progress.doneTotal() > 0 || Boolean(progress.state.last))

function isLast(partId, topicId) {
  const last = progress.state.last
  return Boolean(last && last.part === partId && last.topic === topicId)
}

function confirmReset() {
  if (window.confirm('학습 기록(완료 표시와 마지막 위치)을 모두 지울까요?')) progress.reset()
}
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="grid items-center gap-10 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16 lg:px-8 lg:pb-16 lg:pt-12">
      <div>
        <h1 class="text-[2.5rem] font-extrabold leading-[1.08] tracking-[-0.035em] text-ink sm:text-6xl lg:text-[4.5rem]">
          Claude Code로
          <span class="whitespace-nowrap"><mark class="rounded-lg bg-enter px-2 text-mod">생산성 5배</mark></span>
          올리기
        </h1>
        <p class="mt-6 max-w-measure text-lg leading-relaxed text-ink-soft sm:text-xl">
          백엔드 개발자를 위한 실전 가이드입니다. 복사해서 쓰는 예제 {{ exampleCount }}개로 설치부터 테스트, 리뷰, CI 자동화까지 차례로 익힙니다.
        </p>
        <div class="mt-9 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
          <template v-if="resume">
            <router-link :to="resume.to" class="key key-enter min-h-[60px] px-7 text-lg font-bold">
              이어서 학습하기
              <svg aria-hidden="true" viewBox="0 0 20 20" class="h-5 w-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4v6a2 2 0 0 1-2 2H4m3-3-3 3 3 3" /></svg>
            </router-link>
            <a href="#start" class="key min-h-[52px] px-5 text-base" @click.prevent="toStart">설치 방법 보기</a>
          </template>
          <template v-else>
            <a href="#start" class="key key-enter min-h-[60px] px-7 text-lg font-bold" @click.prevent="toStart">
              설치부터 시작하기
              <svg aria-hidden="true" viewBox="0 0 20 20" class="h-5 w-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4v6a2 2 0 0 1-2 2H4m3-3-3 3 3 3" /></svg>
            </a>
            <router-link to="/part1" class="key min-h-[52px] px-5 text-base">이미 설치했다면 첫 수업으로</router-link>
          </template>
        </div>
        <p v-if="resume" class="mt-4 text-sm text-ink-mute">이어서 볼 주제: {{ resume.label }}</p>
        <p class="mt-5 text-base text-ink-soft">
          팀에 도입할지 정하는 중이라면
          <router-link to="/adopt" class="text-link">장점, 비용, 위험을 한 페이지에서 보세요</router-link>
        </p>

        <p class="mt-6 max-w-measure text-sm leading-relaxed text-ink-mute">
          Claude Code 명령어와 설정을 {{ DOCS_CHECKED_ON }}에 공식 문서와 대조했습니다. ‘생산성 5배’는 <a :href="SOURCE_URL" target="_blank" rel="noopener" class="rounded font-semibold text-ink underline decoration-ink-mute/50 hover:decoration-ink">원본 블로그</a> 시리즈의 표현이며 이 사이트가 측정한 값이 아닙니다.
        </p>
      </div>

      <figure class="relative mx-auto w-full max-w-[420px]">
        <img
          src="/images/hero-keyboard-600.webp"
          srcset="/images/hero-keyboard-600.webp 600w, /images/hero-keyboard-960.webp 960w"
          sizes="(min-width: 1024px) 420px, 88vw"
          width="960"
          height="1200"
          alt="햇빛이 드는 회색 책상 위의 기계식 키보드. 흰색 키캡 사이에 남색 조합 키와 노란색 엔터 키 하나가 놓여 있습니다"
          class="aspect-[4/5] w-full rounded-[28px] object-cover shadow-[0_30px_60px_-30px_rgba(21,27,43,0.55)]"
          fetchpriority="high"
          decoding="async"
        />
      </figure>
    </section>

    <!-- First run -->
    <section id="start" aria-labelledby="start-title" class="scroll-mt-20 px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
      <div class="sheet px-5 py-8 sm:px-10 sm:py-12">
        <h2 id="start-title" class="text-3xl font-extrabold tracking-[-0.03em] text-ink">설치하고 첫 질문까지</h2>
        <p class="mt-3 max-w-measure leading-relaxed text-ink-soft">
          Claude 구독 또는 Console 계정이 필요합니다. 처음 실행하면 브라우저에서 로그인하라는 안내가 나옵니다.
        </p>
        <ol class="mt-8 grid gap-x-8 gap-y-10 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <li class="flex min-w-0 flex-col gap-4">
            <h3 class="flex items-center gap-2.5 text-lg font-bold text-ink"><span class="key key-mod legend h-8 w-8 text-enter [--travel:2px]">1</span>설치합니다</h3>
            <div class="flex flex-wrap content-start gap-2.5 lg:min-h-[3.25rem]" role="group" aria-label="설치 방법">
              <button v-for="i in INSTALLERS" :key="i.id" type="button" class="key px-3 text-sm" :class="{ 'key-mod': installer === i.id }" :aria-pressed="installer === i.id" @click="installer = i.id">{{ i.label }}</button>
            </div>
            <CodeBlock :key="installer" label="설치 명령" :code="installCommand" />
          </li>
          <li class="flex min-w-0 flex-col gap-4">
            <h3 class="flex items-center gap-2.5 text-lg font-bold text-ink"><span class="key key-mod legend h-8 w-8 text-enter [--travel:2px]">2</span>프로젝트에서 실행합니다</h3>
            <p class="text-base leading-relaxed text-ink-soft lg:min-h-[3.25rem]">새 터미널을 열고 작업할 저장소로 이동한 뒤 입력하세요.</p>
            <CodeBlock label="세션 시작" code="claude" />
          </li>
          <li class="flex min-w-0 flex-col gap-4">
            <h3 class="flex items-center gap-2.5 text-lg font-bold text-ink"><span class="key key-mod legend h-8 w-8 text-enter [--travel:2px]">3</span>첫 질문을 합니다</h3>
            <p class="text-base leading-relaxed text-ink-soft lg:min-h-[3.25rem]">코드를 바꾸지 않는 질문으로 시작하면 부담이 없습니다.</p>
            <CodeBlock kind="prompt" label="첫 질문" code="이 프로젝트의 구조와 실행 방법을 설명해줘" />
          </li>
        </ol>
        <div class="mt-10 flex flex-col gap-4 border-t border-case-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <a :href="docsUrl('setup')" target="_blank" rel="noopener" class="text-link text-sm">설치에 문제가 있으면 공식 설치 문서를 확인하세요</a>
          <router-link :to="`${parts[0].path}#${firstLesson.id}`" class="key min-h-[56px] px-6 text-base font-bold" :class="{ 'key-enter': !resume }">
            첫 수업: {{ firstLesson.title }}
            <svg aria-hidden="true" viewBox="0 0 20 20" class="h-5 w-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4v6a2 2 0 0 1-2 2H4m3-3-3 3 3 3" /></svg>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Roadmap keyboard -->
    <section aria-labelledby="roadmap-title" class="px-4 sm:px-6 lg:px-8">
      <div class="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="roadmap-title" class="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">단계별 학습 로드맵</h2>
          <p class="mt-3 max-w-measure text-ink-soft">네 개의 파트가 네 줄의 키입니다. 파트 키로 시작하거나 원하는 주제 키를 바로 누르세요.</p>
        </div>
        <p class="text-sm text-ink-mute tabular-nums">전체 완료 <strong class="font-semibold text-ink">{{ progress.doneTotal() }} / {{ progress.total }}</strong></p>
      </div>

      <div class="plate space-y-4 p-3 sm:p-5">
        <div
          v-for="part in parts"
          :key="part.id"
          class="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.7fr)_repeat(4,minmax(0,1fr))]"
        >
          <router-link
            :to="part.path"
            class="key key-mod group !flex-col !items-start !justify-between gap-3 px-5 pb-5 pt-4 text-left sm:col-span-2 lg:col-span-1 lg:min-h-[168px]"
          >
            <span class="flex w-full items-center justify-between">
              <span class="legend text-enter">STEP {{ part.n }}</span>
              <span class="text-sm font-normal text-mod-legend tabular-nums">{{ progress.doneInPart(part.id) }}/{{ part.topics.length }} 완료</span>
            </span>
            <span>
              <span class="block text-xl font-bold leading-snug tracking-[-0.02em]">Part {{ part.n }}: {{ part.title }}</span>
              <span class="mt-1.5 block text-sm font-normal leading-relaxed text-mod-legend">{{ part.summary }}</span>
            </span>
            <span class="flex items-center gap-1.5 text-sm text-enter">
              학습하기
              <svg aria-hidden="true" viewBox="0 0 16 16" class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
            </span>
          </router-link>

          <router-link
            v-for="(topic, i) in part.topics"
            :key="topic.id"
            :to="`${part.path}#${topic.id}`"
            class="key !flex-col !items-start !justify-between !gap-1 min-h-[84px] px-4 pb-5 pt-3 text-left sm:!gap-2 lg:min-h-[168px]"
          >
            <span class="flex w-full items-center justify-between">
              <span class="legend text-ink-mute">{{ part.n }}.{{ i + 1 }}</span>
              <svg v-if="progress.isDone(part.id, topic.id)" viewBox="0 0 16 16" class="h-4 w-4 text-mod" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="완료"><path d="m3 8.5 3 3 7-7" /></svg>
            </span>
            <span>
              <span class="block text-base font-bold leading-snug tracking-[-0.01em]">{{ topic.title }}</span>
              <span class="mt-1.5 block text-sm font-normal leading-snug text-ink-mute">{{ topic.summary }}</span>
            </span>
            <span
              v-if="isLast(part.id, topic.id)"
              class="homing"
              role="img"
              aria-label="마지막으로 본 주제"
            />
          </router-link>
        </div>
      </div>
      <p class="mt-4 text-sm text-ink-mute">
        노란 돌기는 마지막으로 본 주제, 체크는 완료로 표시한 주제입니다. 기록은 이 브라우저에만 저장됩니다.
        <button v-if="hasProgress" type="button" class="ml-1 inline-flex min-h-[44px] items-center rounded underline decoration-case-line underline-offset-4 hover:text-ink hover:decoration-ink" @click="confirmReset">기록 초기화</button>
      </p>
    </section>

    <!-- Tools -->
    <section aria-labelledby="tools-title" class="mt-24 bg-mod text-alpha">
      <div class="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <h2 id="tools-title" class="max-w-2xl text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">읽은 내용을 바로 사용하세요</h2>
        <div class="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h3 class="text-xl font-bold">명령어 사전</h3>
            <p class="mt-2 max-w-measure leading-relaxed text-mod-legend">명령, 옵션, 단축키, 훅, 설정 파일 {{ REFERENCE.length }}개와 학습 주제를 하고 싶은 일로 찾습니다.</p>
            <form class="mt-6 flex flex-col gap-4 sm:flex-row" role="search" @submit.prevent="openReference">
              <label for="home-search" class="sr-only">명령어 검색</label>
              <input id="home-search" v-model="search" type="search" maxlength="80" autocomplete="off" placeholder="예: 되돌리기" class="field !border-transparent sm:max-w-xs" />
              <button type="submit" class="key min-h-[48px] px-5 text-base">찾기</button>
            </form>
          </div>
          <div>
            <h3 class="text-xl font-bold">설정 만들기</h3>
            <p class="mt-2 max-w-measure leading-relaxed text-mod-legend">기술 스택을 고르면 CLAUDE.md, 권한 규칙, 훅, 리뷰 스킬을 만들어 드립니다.</p>
            <div class="mt-6 flex flex-wrap gap-3">
              <router-link v-for="s in STACKS" :key="s.id" :to="{ path: '/starter', query: { stack: s.id } }" class="key min-h-[48px] px-5 text-base">{{ s.label }}</router-link>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* The homing bump: the raised bar on F and J, here marking where you stopped. */
.homing {
  position: absolute;
  left: 50%;
  bottom: 7px;
  width: 22px;
  height: 4px;
  margin-left: -11px;
  border-radius: 999px;
  background: var(--enter);
  box-shadow: 0 1px 0 var(--enter-side);
}
</style>
