<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { DEFAULT_CHOICES, NAME_LIMIT, OPTIONS, STACKS, buildStarterKit, changedLines, needsJq, parseOn, toInstallScript } from '../domain/starterKit.js'
import { DOCS_CHECKED_ON, docsUrl } from '../data/officialDocs.js'
import { useStarterChoices } from '../composables/useStarterChoices.js'
import { useCopy } from '../composables/useCopy.js'
import { downloadText } from '../composables/downloadText.js'
import CodeBlock from '../components/CodeBlock.vue'

const SOURCES = [
  { title: 'CLAUDE.md', page: 'memory' },
  { title: '설정', page: 'settings' },
  { title: '권한 규칙', page: 'permissions' },
  { title: '훅', page: 'hooks-guide' },
  { title: '스킬', page: 'skills' }
]

const route = useRoute()
const router = useRouter()
const choices = useStarterChoices()

// What the last switch or link did to the open file: { note, marks }.
const change = ref(null)

// Other pages link here with ?stack=node and ?on=format,verify; the link wins over what was saved earlier.
// It is then dropped from the address, so a reload keeps the reader's later choice.
watch(() => route.query, ({ stack: id, on }) => {
  const known = STACKS.some((s) => s.id === id)
  const options = parseOn(on)
  if (!known && !options.length) return
  if (known) choices.stack = id
  if (options.length) {
    const { file } = OPTIONS.find((o) => o.id === options[0])
    const linked = (on) => ({ ...choices, ...Object.fromEntries(options.map((o) => [o, on])) })
    const [before, after] = [false, true].map((on) => buildStarterKit(linked(on)).find((f) => f.path === file)?.content ?? '')
    Object.assign(choices, linked(true), { file })
    change.value = { note: '고른 기능을 표시한 줄에 추가했습니다.', marks: changedLines(before, after) }
  }
  router.replace({ path: route.path })
}, { immediate: true })

const stack = computed(() => STACKS.find((s) => s.id === choices.stack))
const files = computed(() => buildStarterKit(choices))
const script = computed(() => toInstallScript(files.value))

// The open file can disappear when its option is switched off.
const openFile = computed(() => files.value.find((f) => f.path === choices.file) || files.value[0])

const contentOf = (path) => files.value.find((f) => f.path === path)?.content ?? ''

function open(path) {
  choices.file = path
  change.value = null
}

// Switching an option opens the file it belongs to and points at the lines that changed.
function toggle(option) {
  const before = contentOf(option.file)
  choices[option.id] = !choices[option.id]
  const after = contentOf(option.file)
  const on = choices[option.id]
  if (after) choices.file = option.file
  change.value = {
    note: on
      ? `‘${option.label}’ 설정을 ${before ? '표시한 줄에 추가했습니다.' : '이 파일에 만들었습니다.'}${option.id === 'verify' ? ' 실행할 스크립트 verify.sh도 함께 만들었습니다.' : ''}`
      : `‘${option.label}’ 설정을 뺐습니다.`,
    marks: on && before ? changedLines(before, after) : null
  }
}

function reset() {
  Object.assign(choices, DEFAULT_CHOICES)
  change.value = null
}

const { status, copy } = useCopy()
const scriptOpen = ref(false)
async function copyScript() {
  if (!(await copy(script.value))) scriptOpen.value = true
}

function optionDesc(option) {
  return option.id === 'format' ? `${option.desc} ${stack.value.formatNote}` : option.desc
}
</script>

<template>
  <div class="px-4 pb-24 pt-10 sm:px-6 lg:px-8 lg:pt-14">
    <header>
      <h1 class="page-title">설정 만들기</h1>
      <p class="mt-4 max-w-measure text-lg leading-relaxed text-ink-soft">
        기술 스택과 필요한 기능을 고르면 저장소에 넣을 Claude Code 설정 파일을 만듭니다. 입력한 내용은 서버로 보내지 않고 이 브라우저에만 저장합니다.
      </p>
    </header>

    <div class="mt-10 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start xl:gap-14">
      <form class="space-y-9" @submit.prevent>
        <fieldset>
          <legend class="text-lg font-bold text-ink">기술 스택</legend>
          <div class="plate mt-4 grid grid-cols-2 gap-3 p-3 sm:p-4">
            <label
              v-for="s in STACKS"
              :key="s.id"
              class="key choice-key cursor-pointer !flex-col !items-start !gap-1 px-4 py-3.5"
              :class="{ 'key-mod is-pressed': choices.stack === s.id }"
            >
              <input v-model="choices.stack" type="radio" name="stack" :value="s.id" class="sr-only" @change="change = null" />
              <span class="text-base font-bold">{{ s.label }}</span>
              <span class="text-sm font-normal" :class="choices.stack === s.id ? 'text-mod-legend' : 'text-ink-mute'">{{ s.tools }}</span>
            </label>
          </div>
        </fieldset>

        <div>
          <label for="project-name" class="text-lg font-bold text-ink">프로젝트 이름</label>
          <input id="project-name" v-model="choices.name" type="text" :maxlength="NAME_LIMIT" autocomplete="off" placeholder="예: 주문 API" class="field mt-3" @input="open('CLAUDE.md')" aria-describedby="project-name-hint" />
          <p id="project-name-hint" class="mt-2 text-sm text-ink-mute">CLAUDE.md의 제목이 됩니다. 비워 두면 나중에 직접 적을 수 있습니다.</p>
        </div>

        <fieldset>
          <legend class="text-lg font-bold text-ink">포함할 기능</legend>
          <div class="mt-3 divide-y divide-case-line border-y border-case-line">
            <label v-for="o in OPTIONS" :key="o.id" class="flex cursor-pointer items-start gap-4 py-4">
              <input :checked="choices[o.id]" type="checkbox" class="mt-1 h-5 w-5 shrink-0 accent-mod" :aria-describedby="`option-${o.id}`" :aria-label="o.label" @change="toggle(o)" />
              <span>
                <span class="block font-semibold text-ink">{{ o.label }}</span>
                <span :id="`option-${o.id}`" class="mt-1 block text-base leading-relaxed text-ink-soft">{{ optionDesc(o) }}</span>
                <span class="mt-1 block font-mono text-sm text-ink-mute [overflow-wrap:anywhere]">{{ o.file }}</span>
              </span>
            </label>
          </div>
        </fieldset>

        <button type="button" class="key px-4 text-sm" @click="reset">처음 값으로 되돌리기</button>
      </form>

      <section aria-labelledby="files-title" class="min-w-0 lg:sticky lg:top-24">
        <h2 id="files-title" class="text-lg font-bold text-ink">만들어진 파일 {{ files.length }}개</h2>
        <div class="mt-4 flex flex-wrap gap-3" role="group" aria-label="미리 볼 파일">
          <button
            v-for="f in files"
            :key="f.path"
            type="button"
            class="key px-3.5 font-mono text-sm font-medium"
            :class="{ 'key-mod': f === openFile }"
            :aria-pressed="f === openFile"
            @click="open(f.path)"
          >{{ f.path.replace(/^\.claude\//, '') }}</button>
        </div>
        <p class="mt-4 text-base text-ink-soft lg:min-h-[3.25rem]" :class="{ 'font-semibold !text-ink': change }" role="status">{{ change ? change.note : openFile.desc }}</p>
        <CodeBlock :key="openFile.path" class="preview mt-4" kind="file" label="파일 내용" :file="openFile.path" :code="openFile.content" :marks="change?.marks">
          <template #actions>
            <button type="button" class="key key-mod min-h-[44px] !bg-mod-soft px-3 text-sm" :aria-label="`${openFile.path} 내려받기`" @click="downloadText(openFile.path, openFile.content)">
              <svg aria-hidden="true" viewBox="0 0 16 16" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v8M4.5 7 8 10.5 11.5 7M3 13.5h10" /></svg>
              <span class="hidden sm:inline">내려받기</span>
            </button>
          </template>
        </CodeBlock>

      </section>
    </div>

    <!-- Below the form, so the preview above can stay beside the options while they change. -->
    <div class="sheet mt-12 grid gap-12 px-5 py-8 sm:px-10 sm:py-12 lg:grid-cols-2 lg:gap-16">
      <section aria-labelledby="install-title" class="min-w-0">
        <h2 id="install-title" class="text-2xl font-bold tracking-[-0.02em] text-ink">저장소에 한 번에 추가하기</h2>
        <p class="prose-ko mt-2">
          설치 명령을 복사해서 저장소의 루트 폴더에서 붙여넣으세요. 이미 있는 파일은 덮어쓰지 않고 건너뜁니다.
          Windows에서는 Git Bash나 WSL에서 실행하세요.
        </p>
        <p class="prose-ko mt-2">
          <code class="inline-code">.claude/settings.json</code>이 이미 있으면 미리 보기에서 이 파일을 열고 <code class="inline-code">permissions</code>와 <code class="inline-code">hooks</code> 항목을 기존 파일에 직접 합치세요. 합치지 않으면 권한과 훅이 적용되지 않습니다.
        </p>
        <p v-if="needsJq(choices)" class="mt-2 text-base font-semibold text-ink">
          선택한 훅은 jq를 사용합니다. 먼저 <code class="inline-code">brew install jq</code> 또는 <code class="inline-code">apt-get install jq</code>로 설치하세요.
        </p>
        <button type="button" class="key key-enter mt-5 min-h-[56px] w-full px-7 text-base font-bold sm:w-auto" @click="copyScript">
          {{ status === 'copied' ? '복사했습니다' : '설치 명령 복사' }}
        </button>
        <p class="mt-3 text-sm font-semibold text-ink" role="status">
          {{ status === 'failed' ? '브라우저가 클립보드 접근을 막았습니다. 아래 명령을 선택해서 직접 복사하세요.' : status === 'copied' ? '저장소 루트에서 붙여넣은 다음 claude를 실행하세요.' : '' }}
        </p>
        <details :open="scriptOpen" class="mt-2" @toggle="scriptOpen = $event.target.open">
          <summary class="inline-flex min-h-[44px] cursor-pointer items-center text-link">설치 명령 전체 보기</summary>
          <CodeBlock class="preview mt-3" label="설치 명령" :code="script" />
        </details>
      </section>

      <section aria-labelledby="after-title" class="min-w-0">
        <h2 id="after-title" class="text-2xl font-bold tracking-[-0.02em] text-ink">적용한 뒤 확인하기</h2>
        <ol class="mt-3 list-decimal space-y-2 pl-5 text-base leading-relaxed text-ink-soft marker:font-semibold marker:text-ink">
          <li>CLAUDE.md의 구조와 규칙을 실제 저장소에 맞게 고칩니다.</li>
          <li><code class="inline-code">claude</code>를 실행하고 <code class="inline-code">/permissions</code>와 <code class="inline-code">/hooks</code>에서 규칙과 훅이 보이는지 확인합니다.</li>
          <li>문제가 없으면 파일을 커밋해서 팀과 공유합니다.</li>
        </ol>
        <p class="mt-4 flex flex-wrap items-center gap-x-5 text-sm text-ink-mute">
          <span>파일 형식을 {{ DOCS_CHECKED_ON }}에 공식 문서와 대조했습니다.</span>
          <a v-for="s in SOURCES" :key="s.page" :href="docsUrl(s.page)" target="_blank" rel="noopener" class="text-link">{{ s.title }}</a>
        </p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.choice-key:focus-within {
  outline: 2px solid var(--mod);
  outline-offset: 3px;
}
.preview :deep(pre) {
  max-height: 26rem;
  max-height: clamp(14rem, calc(100dvh - 24rem), 32rem);
  overflow-y: auto;
}
</style>
