<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { KINDS, REFERENCE } from '../data/reference.js'
import { DOCS_CHECKED_ON, docsUrl } from '../data/officialDocs.js'
import { GUIDES } from '../data/guides.js'
import { countByKind, looksLikeCommand, parseSearchQuery, searchGuides, searchReference } from '../domain/referenceSearch.js'
import ReferenceRow from '../components/ReferenceRow.vue'

const route = useRoute()
const router = useRouter()

const initial = parseSearchQuery(route.query, KINDS)
const query = ref(initial.query)
const kind = ref(initial.kind)

const results = computed(() => searchReference(REFERENCE, { query: query.value, kind: kind.value }))
const counts = computed(() => countByKind(REFERENCE, query.value))
const GUIDE_LIMIT = 6
// Lessons and adoption notes; a kind filter asks for commands only.
const guideHits = computed(() => searchGuides(GUIDES, query.value))
const guides = computed(() => (kind.value ? [] : guideHits.value))
const total = computed(() => Object.values(counts.value).reduce((a, b) => a + b, guideHits.value.length))
const allGuides = ref(false)
watch(query, () => { allGuides.value = false })
const shownGuides = computed(() => (allGuides.value ? guides.value : guides.value.slice(0, GUIDE_LIMIT)))
const searching = computed(() => query.value.trim() !== '')
// Browsing is grouped by kind; a search is one list with the best match first.
const groups = computed(() =>
  searching.value
    ? [{ id: 'results', label: '명령어와 설정', entries: results.value }].filter((g) => g.entries.length)
    : KINDS.map((k) => ({ ...k, entries: results.value.filter((e) => e.kind === k.id) })).filter((g) => g.entries.length)
)

// Keep the address shareable. Delayed because browsers throttle rapid history updates while typing.
let timer
watch([query, kind], () => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    const next = {}
    if (query.value.trim()) next.q = query.value.trim()
    if (kind.value) next.kind = kind.value
    router.replace({ query: next })
  }, 250)
})
onBeforeUnmount(() => clearTimeout(timer))

// Back, forward and links to /reference?q=... change the address from outside.
watch(() => route.query, (q) => {
  if (route.name !== 'reference') return
  const next = parseSearchQuery(q, KINDS)
  if (next.query !== query.value.trim()) query.value = next.query
  kind.value = next.kind
})

function clear() {
  query.value = ''
  kind.value = null
  document.getElementById('reference-search')?.focus()
}
</script>

<template>
  <div class="px-4 pb-24 pt-10 sm:px-6 lg:px-8 lg:pt-14">
    <header>
      <h1 class="page-title">명령어 사전</h1>
      <p class="mt-4 max-w-measure text-lg leading-relaxed text-ink-soft">
        하고 싶은 일이나 명령어 이름으로 찾으세요. 학습 주제와 도입 안내도 함께 찾습니다. 명령어 {{ REFERENCE.length }}개를 <span class="whitespace-nowrap">{{ DOCS_CHECKED_ON }}</span>에 공식 문서와 대조했습니다.
      </p>
    </header>

    <div class="plate mt-8 p-3 sm:p-4" role="search">
      <label for="reference-search" class="sr-only">명령어, 학습 주제, 도입 안내 검색</label>
      <div class="relative">
        <svg aria-hidden="true" viewBox="0 0 20 20" class="pointer-events-none absolute inset-y-0 left-4 my-auto h-5 w-5 text-ink-mute" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="9" r="5.5" /><path d="m13.5 13.5 3.5 3.5" /></svg>
        <input
          id="reference-search"
          :value="query"
          type="search"
          maxlength="80"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          placeholder="예: 되돌리기, 보안, 비용"
          class="field !min-h-[60px] !pl-12 text-lg"
          @input="query = $event.target.value"
        />
      </div>
      <div class="mt-3 flex flex-wrap gap-3" role="group" aria-label="종류로 거르기">
        <button type="button" class="key px-4 text-sm" :class="{ 'key-mod': kind === null }" :aria-pressed="kind === null" @click="kind = null">
          전체 <span class="tabular-nums" :class="kind === null ? 'text-enter' : 'text-ink-mute'">{{ total }}</span>
        </button>
        <button v-for="k in KINDS" :key="k.id" type="button" class="key px-4 text-sm" :class="{ 'key-mod': kind === k.id }" :aria-pressed="kind === k.id" @click="kind = k.id">
          {{ k.label }} <span class="tabular-nums" :class="kind === k.id ? 'text-enter' : 'text-ink-mute'">{{ counts[k.id] || 0 }}</span>
        </button>
      </div>
    </div>

    <p class="sr-only" role="status">{{ results.length + guides.length ? `${results.length + guides.length}개 항목을 찾았습니다` : '맞는 항목이 없습니다' }}</p>

    <div v-if="results.length || guides.length" class="flex flex-col">
      <section v-if="guides.length" aria-labelledby="guides-title" class="mt-10" :class="{ 'order-last': looksLikeCommand(query) }">
        <div class="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h2 id="guides-title" class="text-2xl font-bold tracking-[-0.02em] text-ink">학습 주제와 안내</h2>
          <p class="text-sm tabular-nums text-ink-mute">{{ guides.length }}개</p>
        </div>
        <ul class="sheet px-5 sm:px-8">
          <li v-for="g in shownGuides" :key="g.to" class="border-t border-case-line first:border-t-0">
            <router-link :to="g.to" class="group grid gap-x-8 gap-y-1 rounded py-5 lg:grid-cols-[7rem_minmax(0,1fr)] lg:items-baseline">
              <span class="text-sm text-ink-mute">{{ g.where }}</span>
              <span>
                <span class="block text-lg font-bold leading-snug text-ink underline decoration-ink-mute/50 underline-offset-4 group-hover:decoration-ink">{{ g.title }}</span>
                <span class="mt-1.5 block max-w-measure text-base leading-relaxed text-ink-soft">{{ g.desc }}</span>
              </span>
            </router-link>
          </li>
        </ul>
        <button v-if="guides.length > shownGuides.length" type="button" class="key mt-4 min-h-[48px] px-5 text-base" @click="allGuides = true">{{ guides.length - shownGuides.length }}개 더 보기</button>
      </section>
      <section v-for="g in groups" :key="g.id" :aria-labelledby="`group-${g.id}`" class="mt-10">
        <div class="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h2 :id="`group-${g.id}`" class="text-2xl font-bold tracking-[-0.02em] text-ink">{{ g.label }}</h2>
          <p v-if="g.hint" class="text-sm text-ink-mute">{{ g.hint }}</p>
          <p v-else class="text-sm tabular-nums text-ink-mute">{{ g.entries.length }}개</p>
        </div>
        <ul class="sheet px-5 sm:px-8">
          <ReferenceRow v-for="entry in g.entries" :key="`${entry.kind}:${entry.term}`" :entry="entry" />
        </ul>
      </section>
    </div>

    <section v-else class="sheet mt-10 px-5 py-10 sm:px-10">
      <h2 class="text-2xl font-bold tracking-[-0.02em] text-ink [overflow-wrap:anywhere]">‘{{ query.trim() }}’에 맞는 항목이 없습니다</h2>
      <p class="prose-ko mt-3">
        {{ total ? `전체에서는 ${total}개를 찾았습니다.` : '단어를 줄이거나 다른 표현으로 검색해 보세요. 이 사이트에는 자주 쓰는 항목만 있습니다.' }}
      </p>
      <div class="mt-6 flex flex-wrap items-center gap-4">
        <button v-if="total" type="button" class="key key-mod min-h-[48px] px-5 text-base" @click="kind = null">전체에서 {{ total }}개 보기</button>
        <button type="button" class="key min-h-[48px] px-5 text-base" @click="clear">검색 지우기</button>
        <a :href="docsUrl('commands')" target="_blank" rel="noopener" class="text-link">공식 명령어 목록</a>
      </div>
    </section>
  </div>
</template>
