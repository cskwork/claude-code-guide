// Rules for the starter kit: turns a few choices into Claude Code configuration files.
// Pure functions. File formats follow the official pages linked from src/views/Starter.vue.

export const STACKS = [
  {
    id: 'spring',
    label: 'Spring Boot',
    tools: 'Java, Gradle',
    test: './gradlew test',
    build: './gradlew build',
    allow: ['Bash(./gradlew test *)', 'Bash(./gradlew build *)'],
    formatNote: 'Gradle Spotless 플러그인이 필요합니다.',
    format: 'case "$f" in *.java) cd "$CLAUDE_PROJECT_DIR" && ./gradlew -q spotlessApply ;; esac',
    layout: ['`src/main/java/`: 애플리케이션 코드', '`src/main/resources/`: 설정과 마이그레이션', '`src/test/java/`: 테스트'],
    rules: ['Controller는 요청 검증과 응답 변환만 맡고 비즈니스 로직은 Service에 둔다.', 'Entity를 API 응답으로 직접 반환하지 않고 DTO로 변환한다.']
  },
  {
    id: 'node',
    label: 'Node.js',
    tools: 'TypeScript, npm',
    test: 'npm test',
    build: 'npm run build',
    allow: ['Bash(npm test *)', 'Bash(npm run build *)', 'Bash(npm run lint *)'],
    formatNote: 'Prettier를 사용합니다.',
    format: 'npx prettier --write --ignore-unknown "$f"',
    layout: ['`src/routes/`: API 라우트', '`src/services/`: 비즈니스 로직', '`tests/`: 테스트'],
    rules: ['데이터베이스는 service 레이어에서만 접근한다.', '외부 입력은 스키마로 검증한 뒤에 사용한다.']
  },
  {
    id: 'python',
    label: 'FastAPI',
    tools: 'Python, pytest',
    test: 'pytest',
    build: 'ruff check .',
    buildLabel: '린트',
    allow: ['Bash(pytest *)', 'Bash(ruff check *)'],
    formatNote: 'Ruff가 필요합니다.',
    format: 'case "$f" in *.py) ruff format "$f" ;; esac',
    layout: ['`app/routers/`: API 라우터', '`app/services/`: 비즈니스 로직', '`tests/`: 테스트'],
    rules: ['요청과 응답은 Pydantic 모델로 정의한다.', '비동기 엔드포인트 안에서 블로킹 I/O를 호출하지 않는다.']
  },
  {
    id: 'go',
    label: 'Go',
    tools: 'Go modules',
    test: 'go test ./...',
    build: 'go build ./...',
    allow: ['Bash(go test *)', 'Bash(go build *)', 'Bash(go vet *)'],
    formatNote: '기본으로 설치되는 gofmt를 사용합니다.',
    format: 'case "$f" in *.go) gofmt -w "$f" ;; esac',
    layout: ['`cmd/`: 실행 진입점', '`internal/`: 애플리케이션 코드', '`*_test.go`: 테스트'],
    rules: ['오류는 무시하지 않고 `%w`로 감싸서 반환한다.', '요청을 처리하는 함수에는 `context.Context`를 첫 번째 인자로 전달한다.']
  }
]

const SETTINGS = '.claude/settings.json'
const VERIFY = '.claude/hooks/verify.sh'
const PROTECT = '.claude/hooks/protect-files.sh'
const SKILL = '.claude/skills/api-review/SKILL.md'

// `file` is where the option shows up, so the page can open it.
export const OPTIONS = [
  { id: 'protect', file: SETTINGS, label: '비밀 파일 보호', desc: '.env와 secrets 폴더를 Claude의 파일 도구가 읽거나 수정하지 못하게 합니다. .env.example도 함께 막힙니다.' },
  { id: 'approve', file: SETTINGS, label: '수정과 명령을 사람이 승인', desc: '터미널 세션을 auto 모드 대신 승인을 받는 모드로 시작합니다. 허용 목록에 있는 테스트와 빌드 명령은 묻지 않고 실행합니다. VS Code 확장은 저장소의 이 설정을 읽지 않으므로, 팀원마다 VS Code 사용자 설정에서 claudeCode.initialPermissionMode를 default로 정해야 합니다.' },
  { id: 'format', file: SETTINGS, label: '수정할 때 자동 포맷팅', desc: 'Claude가 파일을 수정할 때마다 포맷터를 실행합니다.' },
  { id: 'verify', file: SETTINGS, label: '끝내기 전에 테스트', desc: '코드가 바뀐 상태에서 테스트가 실패하면 Claude가 작업을 이어서 고치게 합니다.' },
  { id: 'review', file: SKILL, label: 'API 리뷰 스킬', desc: '/api-review로 팀 기준에 맞춰 리뷰하는 명령을 추가합니다.' }
]

export const NAME_LIMIT = 60

// `file` is the generated file open in the preview.
export const DEFAULT_CHOICES = { stack: 'spring', name: '', protect: true, approve: false, format: false, verify: false, review: true, file: 'CLAUDE.md' }

const stackById = (id) => STACKS.find((s) => s.id === id)

// Accept anything (old saved data, a hand-edited URL) and return a complete, valid choice.
export function parseChoices(raw) {
  const data = raw && typeof raw === 'object' ? raw : {}
  const choices = {
    stack: stackById(data.stack) ? data.stack : DEFAULT_CHOICES.stack,
    name: typeof data.name === 'string' ? data.name.replace(/\s+/g, ' ').slice(0, NAME_LIMIT) : '',
    file: ['CLAUDE.md', SETTINGS, VERIFY, SKILL].includes(data.file) ? data.file : DEFAULT_CHOICES.file
  }
  for (const { id } of OPTIONS) choices[id] = typeof data[id] === 'boolean' ? data[id] : DEFAULT_CHOICES[id]
  return choices
}

// "?on=format,verify" switches options on; unknown names are ignored.
export function parseOn(value) {
  const ids = String((Array.isArray(value) ? value[0] : value) ?? '').split(',')
  return OPTIONS.map((o) => o.id).filter((id) => ids.includes(id))
}

const command = (cmd) => ({ hooks: [{ type: 'command', command: cmd }] })
const protectHook = () => ({ matcher: 'Edit|Write', ...command('bash "$CLAUDE_PROJECT_DIR"/.claude/hooks/protect-files.sh') })
const formatHook = (stack) => ({ matcher: 'Edit|Write', ...command(`f=$(jq -r '.tool_input.file_path') && ${stack.format}`) })
const verifyHook = () => command('bash "$CLAUDE_PROJECT_DIR"/.claude/hooks/verify.sh')

function claudeMd(stack, choices) {
  const lines = [
    `# ${choices.name.trim() || '프로젝트 이름'}`,
    '',
    '## 명령어',
    `- 테스트: \`${stack.test}\``,
    `- ${stack.buildLabel || '빌드'}: \`${stack.build}\``,
    '',
    '## 구조',
    ...stack.layout.map((l) => `- ${l}`),
    '',
    '## 규칙',
    ...stack.rules.map((r) => `- ${r}`),
    '- 새 엔드포인트에는 성공, 입력 오류, 권한 오류 테스트를 작성한다.',
    '- 이미 배포한 데이터베이스 마이그레이션 파일은 수정하지 않는다.',
    '- 비밀번호, 토큰, 개인정보를 로그에 남기지 않는다.',
    '',
    '## 작업 방식',
    '- 여러 파일을 바꾸는 작업은 계획을 먼저 보여주고 승인을 받는다.',
    '- 작업을 마치면 실행한 검사와 결과를 보고하고, 실행하지 않은 검사도 밝힌다.'
  ]
  return lines.join('\n') + '\n'
}

function settingsJson(stack, choices) {
  const settings = {
    $schema: 'https://json.schemastore.org/claude-code-settings.json',
    permissions: { allow: stack.allow }
  }
  if (choices.protect) {
    // Bare names follow gitignore rules, so they match at any depth.
    settings.permissions.deny = ['.env', '.env.*', 'secrets/**'].flatMap((p) => [`Read(${p})`, `Edit(${p})`])
  }
  // Without it, terminal sessions start in auto mode. A project file may set every mode except auto and bypassPermissions.
  if (choices.approve) settings.permissions.defaultMode = 'default'
  const hooks = {}
  if (choices.format) {
    hooks.PostToolUse = [formatHook(stack)]
  }
  if (choices.verify) {
    hooks.Stop = [verifyHook()]
  }
  if (Object.keys(hooks).length) settings.hooks = hooks
  return JSON.stringify(settings, null, 2) + '\n'
}

// Stop hook: a JSON "block" decision sends the failure back to Claude. Not exit 2: Claude Code ignores it
// when stderr contains "No such file" or "can't open", which failing tests often print.
// `stop_hook_active` limits this to one retry, so a test nobody can fix never traps the session.
function verifyScript(stack) {
  return `#!/bin/bash
INPUT=$(cat)
if [ "$(echo "$INPUT" | jq -r '.stop_hook_active')" = "true" ]; then
  exit 0
fi

cd "$CLAUDE_PROJECT_DIR" || exit 0
if CHANGES=$(git status --porcelain 2>/dev/null) && [ -z "$CHANGES" ]; then
  exit 0
fi

if ! OUTPUT=$(${stack.test} 2>&1); then
  printf '%s\\n' "$OUTPUT" | tail -n 40 |
    jq -Rs '{decision: "block", reason: ("테스트가 실패했습니다. 원인을 고친 뒤 마무리하세요.\\n" + .)}'
fi
`
}

const PROTECT_SCRIPT = `#!/bin/bash
INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -er '.tool_input.file_path // ""') || {
  echo "차단: 훅 입력을 읽을 수 없습니다" >&2
  exit 2
}

for pattern in ".env" "secrets/" ".git/"; do
  if [[ "$FILE_PATH" == *"$pattern"* ]]; then
    echo "차단: $FILE_PATH 은(는) 보호된 파일입니다 ($pattern)" >&2
    exit 2
  fi
done

exit 0`

// The hooks lesson for one stack: a settings file and the two scripts it runs.
export function hookExamples(stackId) {
  const stack = stackById(stackId)
  const hooks = { Stop: [verifyHook()], PostToolUse: [formatHook(stack)], PreToolUse: [protectHook()] }
  return [
    { kind: 'file', label: '1. 훅 등록', file: SETTINGS, code: JSON.stringify({ hooks }, null, 2) },
    { kind: 'file', label: '2. 끝내기 전에 테스트', file: VERIFY, code: verifyScript(stack).trimEnd() },
    { kind: 'file', label: '3. 보호할 파일 검사', file: PROTECT, code: PROTECT_SCRIPT },
    { kind: 'prompt', label: '등록된 훅 확인', code: '/hooks' }
  ]
}

const REVIEW_SKILL = `---
name: api-review
description: API 엔드포인트를 팀 기준으로 리뷰한다.
disable-model-invocation: true
---

$ARGUMENTS 의 API 코드를 다음 기준으로 리뷰해줘.
대상을 지정하지 않았으면 현재 브랜치의 변경 사항을 리뷰해줘.

- 인증과 인가를 확인하는가?
- 입력을 검증하고 SQL을 파라미터로 바인딩하는가?
- N+1 쿼리가 없고 목록 조회에 페이지네이션이 있는가?
- 실패 응답의 상태 코드와 메시지가 정확한가?
- 성공, 실패, 경계값 테스트가 있는가?

문제마다 파일, 줄 번호, 수정 방법을 표로 정리해줘.
`

export function buildStarterKit(rawChoices) {
  const choices = parseChoices(rawChoices)
  const stack = stackById(choices.stack)
  const files = [
    { path: 'CLAUDE.md', desc: '세션마다 읽는 프로젝트 지침입니다. 구조와 규칙을 실제 저장소에 맞게 고치세요.', content: claudeMd(stack, choices) },
    { path: SETTINGS, desc: '팀이 함께 쓰는 권한과 훅 설정입니다.', content: settingsJson(stack, choices) }
  ]
  if (choices.verify) files.push({ path: VERIFY, desc: 'Claude가 응답을 마칠 때 테스트를 실행합니다. git에 변경 사항이 없으면 건너뛰고, git 저장소가 아니면 매번 실행합니다.', content: verifyScript(stack) })
  if (choices.review) files.push({ path: SKILL, desc: '/api-review로 실행하는 리뷰 지침입니다.', content: REVIEW_SKILL })
  return files
}

// First and last line (0-based) that differ after a change, or null. A comma added to the line before does not count.
export function changedLines(before, after) {
  const clean = (text) => text.split('\n').map((l) => l.replace(/,$/, ''))
  const a = clean(before)
  const b = clean(after)
  let from = 0
  while (from < b.length && from < a.length && a[from] === b[from]) from++
  let tail = 0
  while (tail < b.length - from && tail < a.length - from && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++
  const to = b.length - 1 - tail
  return to >= from ? { from, to } : null
}

export const needsJq = (choices) => Boolean(choices.format || choices.verify)

// One paste that creates every file. Runs in a subshell, never overwrites an existing file,
// and has no comment lines because an interactive zsh rejects them.
export function toInstallScript(files) {
  let end = 'CLAUDE_GUIDE_EOF'
  while (files.some((f) => f.content.includes(end))) end += '_'
  const steps = files.map(({ path, content }) => {
    const dir = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : ''
    return `if [ -e '${path}' ]; then echo '건너뜀 (이미 있음): ${path}'; else
${dir ? `mkdir -p '${dir}'\n` : ''}cat > '${path}' <<'${end}'
${content.replace(/\n$/, '')}
${end}
echo '생성: ${path}'; fi`
  })
  return `(\n${steps.join('\n')}\n)`
}
