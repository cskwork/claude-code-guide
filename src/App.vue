<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { parts, tools, SITE_NAME, SOURCE_URL } from './data/curriculum.js'
import { useProgress } from './composables/useProgress.js'

const route = useRoute()
const router = useRouter()
const progress = useProgress()
const mobileMenuOpen = ref(false)

// A page change moves focus to the new content, so keyboard and screen reader users start there.
let focusAfterNavigation = 'main'
watch(() => route.path, async () => {
  mobileMenuOpen.value = false
  await nextTick()
  document.getElementById(focusAfterNavigation)?.focus({ preventScroll: true })
  focusAfterNavigation = 'main'
})

// "/" opens the search from anywhere, like the search key in many developer docs.
function onKeydown(event) {
  if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return
  const t = event.target
  if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
  event.preventDefault()
  if (route.path === '/reference') {
    document.getElementById('reference-search')?.focus()
  } else {
    focusAfterNavigation = 'reference-search'
    router.push('/reference')
  }
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

function isCurrent(path) {
  return route.path === path
}
</script>

<template>
  <a href="#main" class="key key-enter fixed left-4 -top-24 z-[60] min-h-[48px] px-4 text-sm focus:top-3">본문으로 건너뛰기</a>

  <header class="sticky top-0 z-50 border-b border-case-line/70 bg-case/90 backdrop-blur-md supports-[backdrop-filter]:bg-case/80">
    <div class="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
      <router-link to="/" class="flex min-h-[44px] items-center gap-3 rounded-lg" :aria-label="`${SITE_NAME} 홈`">
        <span aria-hidden="true" class="key key-mod h-9 w-9 shrink-0 [--travel:2px]">
          <svg viewBox="0 0 20 20" class="h-4 w-4 text-enter" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 6 4 4-4 4M11 15h4" /></svg>
        </span>
        <span class="text-[1.0625rem] font-extrabold tracking-[-0.02em] text-ink">{{ SITE_NAME }}</span>
      </router-link>

      <nav aria-label="파트" class="hidden items-center gap-2 xl:flex">
        <router-link
          v-for="p in parts"
          :key="p.id"
          :to="p.path"
          class="key min-h-[44px] px-3 text-sm [--travel:2px]"
          :class="isCurrent(p.path) ? 'key-mod is-pressed' : ''"
          :aria-current="isCurrent(p.path) ? 'page' : undefined"
        >
          <span class="legend" :class="isCurrent(p.path) ? 'text-enter' : 'text-ink-mute'">{{ p.n }}</span>
          {{ p.title }}
        </router-link>
        <span class="mx-2 text-sm text-ink-mute tabular-nums" :title="`전체 ${progress.total}개 주제 중 완료한 주제 수`">
          완료 <strong class="font-semibold text-ink">{{ progress.doneTotal() }}</strong>/{{ progress.total }}
        </span>
        <router-link
          v-for="t in tools"
          :key="t.id"
          :to="t.path"
          class="key min-h-[44px] px-3 text-sm [--travel:2px]"
          :class="isCurrent(t.path) ? 'key-mod is-pressed' : ''"
          :aria-current="isCurrent(t.path) ? 'page' : undefined"
        >
          {{ t.title }}
          <kbd v-if="t.id === 'reference'" class="rounded bg-case px-1.5 text-sm font-medium text-ink-mute" title="단축키 /">/</kbd>
        </router-link>
      </nav>

      <div class="flex items-center gap-2 xl:hidden">
        <router-link to="/reference" class="key min-h-[44px] px-3 text-sm [--travel:2px]" aria-label="검색" :class="isCurrent('/reference') ? 'key-mod is-pressed' : ''">
          <svg aria-hidden="true" viewBox="0 0 20 20" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="9" r="5.5" /><path d="m13.5 13.5 3.5 3.5" /></svg>
        </router-link>
        <button
          type="button"
          class="key min-h-[44px] px-3 text-sm [--travel:2px]"
          :aria-expanded="mobileMenuOpen"
          aria-controls="mobile-menu"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <path v-if="!mobileMenuOpen" d="M3 6h14M3 10h14M3 14h14" />
            <path v-else d="m5 5 10 10M15 5 5 15" />
          </svg>
          {{ mobileMenuOpen ? '닫기' : '목차' }}
        </button>
      </div>
    </div>

    <div v-show="mobileMenuOpen" id="mobile-menu" class="border-t border-case-line/70 bg-case xl:hidden">
      <nav aria-label="파트 (모바일)" class="grid gap-3 px-4 py-4 sm:grid-cols-2 lg:px-8 sm:px-6">
        <router-link
          to="/"
          class="key min-h-[52px] !justify-start px-4 text-[0.9375rem]"
          :class="isCurrent('/') ? 'key-mod is-pressed' : ''"
          :aria-current="isCurrent('/') ? 'page' : undefined"
        >홈</router-link>
        <router-link
          v-for="p in parts"
          :key="p.id"
          :to="p.path"
          class="key min-h-[52px] !justify-start px-4 text-[0.9375rem]"
          :class="isCurrent(p.path) ? 'key-mod is-pressed' : ''"
          :aria-current="isCurrent(p.path) ? 'page' : undefined"
        >
          <span class="legend" :class="isCurrent(p.path) ? 'text-enter' : 'text-ink-mute'">{{ p.n }}</span>
          Part {{ p.n }}: {{ p.title }}
          <span class="ml-auto text-sm font-normal tabular-nums" :class="isCurrent(p.path) ? 'text-mod-legend' : 'text-ink-mute'">{{ progress.doneInPart(p.id) }}/{{ p.topics.length }}</span>
        </router-link>
        <router-link
          v-for="t in tools"
          :key="t.id"
          :to="t.path"
          class="key min-h-[52px] !justify-start px-4 text-[0.9375rem]"
          :class="isCurrent(t.path) ? 'key-mod is-pressed' : ''"
          :aria-current="isCurrent(t.path) ? 'page' : undefined"
        >
          {{ t.title }}
          <span class="ml-auto text-sm font-normal" :class="isCurrent(t.path) ? 'text-mod-legend' : 'text-ink-mute'">{{ t.hint }}</span>
        </router-link>
      </nav>
    </div>
  </header>

  <main id="main" tabindex="-1" class="focus:outline-none">
    <router-view />
  </main>

  <footer class="border-t border-white/10 bg-mod text-mod-legend">
    <div class="flex flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-end md:justify-between lg:px-8">
      <div>
        <p class="text-base font-bold text-alpha">{{ SITE_NAME }}</p>
        <p class="mt-2 max-w-measure text-sm leading-relaxed">
          백엔드 개발자를 위한 한국어 Claude Code 가이드입니다. Anthropic의 공식 사이트가 아닙니다.
        </p>
      </div>
      <p class="text-sm">
        원본 글:
        <a :href="SOURCE_URL" class="inline-flex min-h-[44px] items-center rounded font-semibold text-enter underline decoration-enter/40 hover:decoration-enter" target="_blank" rel="noopener">MemoryHub</a>
        블로그 시리즈
      </p>
    </div>
  </footer>
</template>
