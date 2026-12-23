<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { parts, findTopic, topicKey, SOURCE_URL } from '../data/curriculum.js'
import { exampleCount } from '../data/examples.js'
import { INSTALLERS } from '../data/install.js'
import { DOCS_CHECKED_ON, docsUrl } from '../data/officialDocs.js'
import { REFERENCE } from '../data/reference.js'
import { STACKS } from '../domain/starterKit.js'
import { useProgress } from '../composables/useProgress.js'
import CodeBlock from '../components/CodeBlock.vue'

const router = useRouter()
const progress = useProgress()

const installer = ref(INSTALLERS[0].id)
const installCommand = computed(() => INSTALLERS.find((i) => i.id === installer.value).code)

const search = ref('')
function openReference() {
  const q = search.value.trim()
  router.push({ path: '/reference', query: q ? { q } : {} })
}

const resume = computed(() => {
  const last = progress.state.last
  if (!last) return null
  const found = findTopic(topicKey(last.part, last.topic))
  return found && { to: found.to, label: `Part ${found.part.n} · ${found.topic.title}` }
})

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
    <section class="grid items-center gap-10 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16 lg:px-8 lg:pb-24 lg:pt-16">
      <div>
        <h1 class="text-[2.5rem] font-extrabold leading-[1.08] tracking-[-0.035em] text-ink sm:text-6xl lg:text-[4.5rem]">
          Claude Code로
          <span class="whitespace-nowrap"><mark class="rounded-lg bg-enter px-2 text-mod">생산성 5배</mark></span>
          올리기
        </h1>
        <p class="mt-6 max-w-measure text-lg leading-relaxed text-ink-soft sm:text-xl">
          백엔드 개발자를 위한 실전 가이드입니다. 복사해서 쓰는 예제 {{ exampleCount }}개로 API 개발, 테스트, 리뷰, CI 자동화를 차례로 익힙니다.
        </p>
        <div class="mt-9 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
          <router-link
            :to="resume ? resume.to : '/part1'"
            class="key key-enter min-h-[60px] px-7 text-lg font-bold"
          >
            {{ resume ? '이어서 학습하기' : '학습 시작하기' }}
            <svg aria-hidden="true" viewBox="0 0 20 20" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4v6a2 2 0 0 1-2 2H4m3-3-3 3 3 3" /></svg>
          </router-link>
          <a
            :href="SOURCE_URL"
            target="_blank"
            rel="noopener"
            class="key min-h-[52px] px-5 text-[0.9375rem]"
          >
            원본 블로그 보기
            <svg aria-hidden="true" viewBox="0 0 16 16" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 3h7v7M13 3 4 12" /></svg>
          </a>
        </div>
        <p v-if="resume" class="mt-4 text-sm text-ink-mute">마지막 위치: {{ resume.label }}</p>

        <p class="mt-10 max-w-measure text-sm leading-relaxed text-ink-mute">
          Claude Code 명령어와 설정을 {{ DOCS_CHECKED_ON }}에 공식 문서와 대조했습니다. ‘생산성 5배’는 원본 블로그 시리즈의 표현이며 이 사이트가 측정한 값이 아닙니다.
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
    <section aria-labelledby="start-title" class="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
      <div class="sheet px-5 py-8 sm:px-10 sm:py-12">
        <h2 id="start-title" class="text-3xl font-extrabold tracking-[-0.03em] text-ink">아직 설치하지 않았다면</h2>
        <p class="mt-3 max-w-measure leading-relaxed text-ink-soft">
          Claude 구독 또는 Console 계정이 필요합니다. 처음 실행하면 브라우저에서 로그인하라는 안내가 나옵니다.
        </p>
        <ol class="mt-8 grid gap-x-8 gap-y-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <li class="flex min-w-0 flex-col gap-4">
            <h3 class="flex items-center gap-2.5 text-lg font-bold text-ink"><span class="key key-mod legend h-8 w-8 text-enter [--travel:2px]">1</span>설치합니다</h3>
            <div class="flex flex-wrap gap-2.5" role="group" aria-label="설치 방법">
              <button v-for="i in INSTALLERS" :key="i.id" type="button" class="key px-3 text-sm" :class="{ 'key-mod': installer === i.id }" :aria-pressed="installer === i.id" @click="installer = i.id">{{ i.label }}</button>
            </div>
            <CodeBlock :key="installer" class="lg:mt-auto" label="설치 명령" :code="installCommand" />
          </li>
          <li class="flex min-w-0 flex-col gap-4">
            <h3 class="flex items-center gap-2.5 text-lg font-bold text-ink"><span class="key key-mod legend h-8 w-8 text-enter [--travel:2px]">2</span>프로젝트에서 실행합니다</h3>
            <p class="text-base leading-relaxed text-ink-soft">새 터미널을 열고 작업할 저장소로 이동한 뒤 입력하세요.</p>
            <CodeBlock class="lg:mt-auto" label="세션 시작" code="claude" />
          </li>
          <li class="flex min-w-0 flex-col gap-4">
            <h3 class="flex items-center gap-2.5 text-lg font-bold text-ink"><span class="key key-mod legend h-8 w-8 text-enter [--travel:2px]">3</span>첫 질문을 합니다</h3>
            <p class="text-base leading-relaxed text-ink-soft">코드를 바꾸지 않는 질문으로 시작하면 부담이 없습니다.</p>
            <CodeBlock class="lg:mt-auto" kind="prompt" label="첫 질문" code="이 프로젝트의 구조와 실행 방법을 설명해줘" />
          </li>
        </ol>
        <a :href="docsUrl('setup')" target="_blank" rel="noopener" class="text-link mt-4 text-sm">설치에 문제가 있으면 공식 설치 문서를 확인하세요</a>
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
          class="grid grid-cols-2 gap-3 lg:grid-cols-[minmax(0,1.7fr)_repeat(4,minmax(0,1fr))]"
        >
          <router-link
            :to="part.path"
            class="key key-mod group col-span-2 !flex-col !items-start !justify-between gap-3 px-5 pb-5 pt-4 text-left lg:col-span-1 lg:min-h-[168px]"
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
            class="key !flex-col !items-start !justify-between min-h-[96px] px-4 pb-5 pt-3 text-left lg:min-h-[168px]"
          >
            <span class="flex w-full items-center justify-between">
              <span class="legend text-ink-mute">{{ part.n }}.{{ i + 1 }}</span>
              <svg v-if="progress.isDone(part.id, topic.id)" viewBox="0 0 16 16" class="h-4 w-4 text-mod" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="완료"><path d="m3 8.5 3 3 7-7" /></svg>
            </span>
            <span>
              <span class="block text-[0.9375rem] font-bold leading-snug tracking-[-0.01em]">{{ topic.title }}</span>
              <span class="mt-1.5 hidden text-sm font-normal leading-snug text-ink-mute lg:block">{{ topic.summary }}</span>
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
            <p class="mt-2 max-w-measure leading-relaxed text-mod-legend">명령, 옵션, 단축키, 훅, 설정 파일 {{ REFERENCE.length }}개를 하고 싶은 일로 찾습니다.</p>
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
