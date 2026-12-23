// Single source of truth for the four-part path.
// Nav, home roadmap, topic keys, pager, page titles and progress all read from here.

export const parts = [
  {
    id: 'part1',
    n: 1,
    path: '/part1',
    title: '기본 워크플로우',
    lede: '병렬 세션, 테스트, 프로젝트 지침, 계획까지 매일 쓰는 작업 방식을 익힙니다',
    summary: 'worktree 병렬 개발, TDD, CLAUDE.md, Plan Mode',
    topics: [
      { id: 'multiinstance', title: 'Multi-instance 병렬 개발', summary: '세션마다 git worktree를 나눠 여러 작업을 충돌 없이 진행합니다.' },
      { id: 'tdd', title: 'TDD 워크플로우', summary: '실패하는 테스트를 먼저 만들고 Claude가 통과시키게 합니다.' },
      { id: 'conventions', title: '프로젝트 규칙 (CLAUDE.md)', summary: 'CLAUDE.md에 명령어와 팀 규칙을 적어 세션마다 읽게 합니다.' },
      { id: 'planning', title: 'Plan Mode', summary: '코드를 수정하기 전에 계획을 받아 검토합니다.' }
    ]
  },
  {
    id: 'part2',
    n: 2,
    path: '/part2',
    title: '고급 통합',
    lede: '데이터베이스와 GitHub를 연결하고, 큰 작업을 나눠 커밋과 PR까지 진행합니다',
    summary: 'MCP 연결, 이미지와 URL 활용, 마이그레이션, 커밋과 PR',
    topics: [
      { id: 'mcp', title: 'MCP 통합', summary: '데이터베이스와 GitHub를 Claude에 연결합니다.' },
      { id: 'screenshot', title: 'Screenshot/URL 컨텍스트', summary: '화면, 문서 주소, 파일을 프롬프트에 포함합니다.' },
      { id: 'checklist', title: '체크리스트 기반 마이그레이션', summary: '큰 변경을 확인할 수 있는 단위로 나눕니다.' },
      { id: 'commit', title: '자동 커밋 & PR', summary: '변경을 검토하고 커밋 메시지와 PR 설명을 만듭니다.' }
    ]
  },
  {
    id: 'part3',
    n: 3,
    path: '/part3',
    title: '확장 기능',
    lede: '사고 수준을 조절하고, 서브에이전트와 비대화형 실행으로 작업 범위를 넓힙니다',
    summary: '사고 수준, 서브에이전트, 로그 분석, CI 자동화',
    topics: [
      { id: 'thinking', title: '사고 수준 (Effort)', summary: '문제 난이도에 맞춰 추론에 쓰는 토큰을 조절합니다.' },
      { id: 'subagent', title: 'Subagent 병렬 처리', summary: '조사와 검토를 별도 컨텍스트에 나눠 맡깁니다.' },
      { id: 'log', title: '로그 분석', summary: '최근 로그를 파이프로 전달해 원인을 찾습니다.' },
      { id: 'headless', title: 'Headless Mode', summary: 'claude -p를 스크립트와 CI에서 실행합니다.' }
    ]
  },
  {
    id: 'part4',
    n: 4,
    path: '/part4',
    title: '팀 워크플로우',
    lede: '코드 검색, 스킬, 훅, 플러그인으로 팀이 같은 방식으로 일하게 합니다',
    summary: '코드 검색, 스킬, 훅, 플러그인',
    topics: [
      { id: 'rag', title: '코드 검색과 RAG', summary: '기본 검색, 언어 서버, 벡터 검색을 비교합니다.' },
      { id: 'slash', title: '스킬과 Slash Command', summary: '반복하는 프롬프트를 팀 명령어로 만듭니다.' },
      { id: 'hooks', title: 'Quality Hooks', summary: '포맷팅과 파일 보호를 매번 실행되게 합니다.' },
      { id: 'template', title: '프로젝트 템플릿', summary: '검증한 설정을 플러그인으로 묶어 공유합니다.' }
    ]
  }
]

export const SITE_NAME = 'Claude Code 마스터'
export const SOURCE_URL = 'https://memoryhub.tistory.com'

// Tool pages beside the course.
export const tools = [
  { id: 'reference', path: '/reference', title: '명령어 사전' },
  { id: 'starter', path: '/starter', title: '설정 만들기' }
]

export const totalTopics = parts.reduce((sum, p) => sum + p.topics.length, 0)

export function getPart(id) {
  return parts.find((p) => p.id === id) || null
}

export function topicKey(partId, topicId) {
  return `${partId}/${topicId}`
}

// "part1/tdd" -> { part, topic, to }, or null when either half is unknown.
export function findTopic(key) {
  const [partId, topicId] = String(key).split('/')
  const part = getPart(partId)
  const topic = part && part.topics.find((t) => t.id === topicId)
  return topic ? { part, topic, to: `${part.path}#${topic.id}` } : null
}

// Resolve a URL hash ("#tdd") to a valid topic id of the part, else the first topic.
export function resolveTopic(part, hash) {
  const wanted = (hash || '').replace(/^#/, '')
  const match = part.topics.find((t) => t.id === wanted)
  return match ? match.id : part.topics[0].id
}

export function neighbours(partId) {
  const i = parts.findIndex((p) => p.id === partId)
  return { prev: i > 0 ? parts[i - 1] : null, next: i >= 0 && i < parts.length - 1 ? parts[i + 1] : null }
}
