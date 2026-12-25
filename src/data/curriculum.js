// Single source of truth for the four-part path. Topics are ordered from easy to advanced.
// Nav, home roadmap, topic keys, pager, page titles and progress all read from here.

export const parts = [
  {
    id: 'part1',
    n: 1,
    path: '/part1',
    title: '기본 워크플로우',
    lede: '프로젝트 규칙을 알려 주고, 계획을 받고, 테스트로 확인하는 기본 순서를 익힙니다',
    summary: 'CLAUDE.md, Plan Mode, TDD, worktree 병렬 개발',
    topics: [
      { id: 'conventions', title: '프로젝트 규칙 (CLAUDE.md)', summary: 'CLAUDE.md에 명령어와 팀 규칙을 적어 세션마다 읽게 합니다.', keywords: '규칙 지침 컨벤션 표준화 팀' },
      { id: 'planning', title: 'Plan Mode', summary: '코드를 수정하기 전에 계획을 받아 검토합니다.', keywords: '계획 플랜 설계 검토 승인' },
      { id: 'tdd', title: 'TDD 워크플로우', summary: '실패하는 테스트를 먼저 만들고 Claude가 통과시키게 합니다.', keywords: '테스트 검증 품질' },
      { id: 'multiinstance', title: 'Multi-instance 병렬 개발', summary: '세션마다 git worktree를 나눠 여러 작업을 충돌 없이 진행합니다.', keywords: '병렬 동시 브랜치 충돌 worktree 세션' }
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
      { id: 'mcp', title: 'MCP 통합', summary: '데이터베이스와 GitHub를 Claude에 연결합니다.', keywords: '연동 연결 데이터베이스 github 외부 서비스' },
      { id: 'screenshot', title: 'Screenshot/URL 컨텍스트', summary: '화면, 문서 주소, 파일을 프롬프트에 포함합니다.', keywords: '이미지 화면 캡처 문서 주소 링크 파일' },
      { id: 'checklist', title: '체크리스트 기반 마이그레이션', summary: '큰 변경을 확인할 수 있는 단위로 나눕니다.', keywords: '마이그레이션 단계 큰 작업 되돌리기' },
      { id: 'commit', title: '자동 커밋 & PR', summary: '변경을 검토하고 커밋 메시지와 PR 설명을 만듭니다.', keywords: '커밋 pr 풀 리퀘스트 리뷰 git' }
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
      { id: 'thinking', title: '사고 수준 (Effort)', summary: '문제 난이도에 맞춰 추론에 쓰는 토큰을 조절합니다.', keywords: '추론 생각 깊이 비용 토큰 effort' },
      { id: 'subagent', title: 'Subagent 병렬 처리', summary: '조사와 검토를 별도 컨텍스트에 나눠 맡깁니다.', keywords: '서브에이전트 병렬 조사 보안 검토' },
      { id: 'log', title: '로그 분석', summary: '최근 로그를 파이프로 전달해 원인을 찾습니다.', keywords: '오류 장애 원인 디버깅' },
      { id: 'headless', title: 'Headless Mode', summary: 'claude -p를 스크립트와 CI에서 실행합니다.', keywords: '자동화 ci 스크립트 github actions 비대화형 비용' }
    ]
  },
  {
    id: 'part4',
    n: 4,
    path: '/part4',
    title: '팀 워크플로우',
    lede: '훅, 스킬, 플러그인으로 팀이 같은 방식으로 일하게 합니다',
    summary: '훅, 스킬, 플러그인, 코드 검색',
    topics: [
      { id: 'hooks', title: 'Quality Hooks', summary: '테스트, 포맷팅, 파일 보호를 자동으로 실행합니다.', keywords: '훅 자동 저장할 때 검사 린트 테스트 포맷팅 파일 보호 보안 settings.json' },
      { id: 'slash', title: '스킬과 Slash Command', summary: '반복하는 프롬프트를 팀 명령어로 만듭니다.', keywords: '스킬 명령어 팀 리뷰 반복 프롬프트' },
      { id: 'template', title: '프로젝트 템플릿', summary: '검증한 설정을 플러그인으로 묶어 공유합니다.', keywords: '플러그인 공유 배포 팀 표준화' },
      { id: 'rag', title: '코드 검색과 RAG', summary: '기본 검색, 언어 서버, 벡터 검색을 비교합니다.', keywords: '색인 임베딩 벡터 검색 보안 외부 전송 주의' }
    ]
  }
]

export const SITE_NAME = 'Claude Code 마스터'
export const SOURCE_URL = 'https://memoryhub.tistory.com'

// Tool pages beside the course.
export const tools = [
  { id: 'reference', path: '/reference', title: '명령어 사전', hint: '명령과 주제 검색' },
  { id: 'starter', path: '/starter', title: '설정 만들기', hint: '스택별 훅과 권한' },
  { id: 'adopt', path: '/adopt', title: '팀 도입 검토', hint: '장점, 비용, 위험' }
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

// Where "continue" leads: the last topic or, when that one is done, the next unfinished topic.
// The same part comes first, so topics skipped earlier in it are not left behind.
export function resumeTopic({ done, last }) {
  if (!last) return null
  const keys = parts.flatMap((p) => p.topics.map((t) => topicKey(p.id, t.id)))
  const at = keys.indexOf(topicKey(last.part, last.topic))
  if (at < 0) return null
  const ahead = [...keys.slice(at), ...keys.slice(0, at)]
  const open = ahead.filter((k) => !done.includes(k))
  if (!done.includes(keys[at])) return findTopic(keys[at])
  return findTopic(open.find((k) => k.startsWith(`${last.part}/`)) || open[0] || keys[at])
}

export function neighbours(partId) {
  const i = parts.findIndex((p) => p.id === partId)
  return { prev: i > 0 ? parts[i - 1] : null, next: i >= 0 && i < parts.length - 1 ? parts[i + 1] : null }
}
