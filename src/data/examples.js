// Copy-ready examples and official sources for every topic, keyed by "part/topic".
//
// Each example is one thing the reader can paste in one place:
//   shell  - a terminal. No comment lines: zsh, the macOS default, rejects a pasted "# ...".
//   prompt - the Claude Code input box.
//   file   - a file at `file`.
// tests/content.test.js checks every flag, slash command, hook event and setting used here
// against src/data/reference.js.

const claudeMd = `# 주문 API

## 명령어
- 테스트: \`npm test\`
- 린트: \`npm run lint\`
- 개발 서버: \`npm run dev\`

## 구조
- \`src/routes/\`: API 라우트
- \`src/services/\`: 비즈니스 로직
- \`src/models/\`: 데이터베이스 모델

## 규칙
- 데이터베이스는 service 레이어에서만 접근한다.
- 예외는 \`handleError\` 미들웨어로 전달한다.
- 새 엔드포인트에는 성공, 실패, 권한 오류 통합 테스트를 작성한다.
- 목록 API는 \`page\`와 \`limit\` 쿼리 파라미터를 받는다.
- 이미 배포한 마이그레이션 파일은 수정하지 않는다.`

const mcpJson = `{
  "mcpServers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer \${GITHUB_PAT}"
      }
    }
  }
}`

const reviewerAgent = `---
name: security-reviewer
description: 인증, 결제, 개인정보를 다루는 코드를 바꾼 뒤 보안 문제를 검토한다.
tools: Read, Grep, Glob
---

당신은 백엔드 보안 검토자다. 변경된 코드에서 다음을 확인한다.

- 인증과 인가 누락
- SQL 인젝션과 입력 검증 누락
- 로그에 남는 비밀번호, 토큰, 개인정보

문제마다 파일과 줄 번호, 재현 조건, 수정 방법을 함께 보고한다.
문제가 없으면 확인한 범위를 적는다.`

const reviewWorkflow = `name: Claude PR Review
on:
  pull_request:
    types: [opened, synchronize, ready_for_review, reopened]
jobs:
  review:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pull-requests: read
      issues: read
      id-token: write
    steps:
      - uses: actions/checkout@v6
        with:
          fetch-depth: 1
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: \${{ secrets.ANTHROPIC_API_KEY }}
          plugin_marketplaces: "https://github.com/anthropics/claude-plugins-official.git"
          plugins: "code-review@claude-plugins-official"
          prompt: "/code-review:code-review --comment \${{ github.repository }}/pull/\${{ github.event.pull_request.number }}"
          claude_args: '--allowedTools "mcp__github_inline_comment__create_inline_comment"'`

const reviewSkill = `---
name: api-review
description: API 엔드포인트를 팀 기준으로 리뷰한다.
disable-model-invocation: true
---

$ARGUMENTS 의 API 코드를 다음 기준으로 리뷰해줘.

## 보안
- 인증과 인가를 확인하는가?
- 입력을 검증하고 SQL을 파라미터로 바인딩하는가?

## 성능
- N+1 쿼리가 없는가?
- 목록 조회에 페이지네이션이 있는가?

## 오류 처리와 테스트
- 실패 응답의 상태 코드와 메시지가 정확한가?
- 성공, 실패, 경계값 테스트가 있는가?

문제마다 파일, 줄 번호, 수정 방법을 표로 정리해줘.`

const hookSettings = `{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "bash \\"$CLAUDE_PROJECT_DIR\\"/.claude/hooks/protect-files.sh"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "f=$(jq -r '.tool_input.file_path') && npx prettier --write --ignore-unknown \\"$f\\""
          }
        ]
      }
    ]
  }
}`

const protectScript = `#!/bin/bash
INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -er '.tool_input.file_path // ""') || {
  echo "차단: 훅 입력을 읽을 수 없습니다" >&2
  exit 2
}

for pattern in ".env" "package-lock.json" ".git/"; do
  if [[ "$FILE_PATH" == *"$pattern"* ]]; then
    echo "차단: $FILE_PATH 은(는) 보호된 파일입니다 ($pattern)" >&2
    exit 2
  fi
done

exit 0`

const pluginManifest = `{
  "name": "team-backend",
  "description": "백엔드 팀이 함께 쓰는 리뷰 스킬과 품질 훅",
  "version": "1.0.0"
}`

export const TOPIC_EXAMPLES = {
  'part1/multiinstance': {
    docs: [{ title: 'worktree로 병렬 세션 실행하기', page: 'worktrees' }],
    examples: [
      { kind: 'shell', label: '터미널 1: API 개발 세션', code: 'claude --worktree user-api' },
      { kind: 'prompt', label: '터미널 1에 입력', code: 'User 리소스의 CRUD API를 만들어줘.\nRESTful 설계 원칙을 따르고 Joi로 입력을 검증해줘.\n통합 테스트까지 작성해서 통과시켜줘.' },
      { kind: 'shell', label: '터미널 2: 마이그레이션 세션', code: 'claude --worktree order-migration' },
      { kind: 'prompt', label: '터미널 2에 입력', code: 'orders 테이블을 만드는 마이그레이션 파일을 작성해줘.\ncreatedAt, updatedAt 타임스탬프를 포함하고\n롤백까지 실행해서 확인해줘.' }
    ]
  },
  'part1/tdd': {
    docs: [
      { title: '일반적인 워크플로우: 테스트 작업', page: 'common-workflows' },
      { title: '모범 사례', page: 'best-practices' }
    ],
    examples: [
      { kind: 'prompt', label: '1단계: 실패하는 테스트 작성', code: 'findUserByEmail 함수의 테스트를 먼저 작성해줘. 구현은 아직 하지 마.\n- 이메일이 있으면 사용자 객체를 반환한다\n- 이메일이 없으면 null을 반환한다\n- 이메일 형식이 잘못되면 ValidationError를 던진다\n테스트를 실행해서 기능이 없기 때문에 실패하는지 보여줘.' },
      { kind: 'prompt', label: '2단계: 테스트를 통과하는 구현', code: '테스트는 수정하지 말고 findUserByEmail을 구현해줘.\n모든 테스트가 통과할 때까지 실행하고 고쳐줘.' },
      { kind: 'prompt', label: '3단계: 리팩토링', code: '테스트가 통과하는 상태를 유지하면서 중복을 제거해줘.\n바꾼 이유를 항목별로 설명해줘.' }
    ]
  },
  'part1/conventions': {
    docs: [{ title: 'Claude가 프로젝트를 기억하는 방법', page: 'memory' }],
    examples: [
      { kind: 'prompt', label: '초안 만들기', code: '/init' },
      { kind: 'file', label: 'CLAUDE.md 예제', file: 'CLAUDE.md', code: claudeMd }
    ]
  },
  'part1/planning': {
    docs: [{ title: '권한 모드: 편집 전에 분석하기', page: 'permission-modes' }],
    examples: [
      { kind: 'shell', label: 'Plan Mode로 세션 시작', code: 'claude --permission-mode plan' },
      { kind: 'prompt', label: '마이그레이션 계획 요청', code: 'Sequelize를 Prisma로 옮기려고 해.\n1. 현재 모델과 쿼리 사용처를 분석하고\n2. 단계마다 배포할 수 있는 순서를 정하고\n3. 단계별 검증 방법과 되돌리는 방법을 적어줘.' },
      { kind: 'prompt', label: '세션 중에 한 번만 계획하기', code: '/plan 결제 모듈을 별도 서비스로 분리' }
    ]
  },
  'part2/mcp': {
    docs: [{ title: 'MCP로 도구 연결하기', page: 'mcp' }],
    examples: [
      { kind: 'shell', label: 'PostgreSQL 연결 (DBHub)', code: 'claude mcp add --transport stdio db -- npx -y @bytebase/dbhub \\\n  --dsn "postgresql://readonly:pass@localhost:5432/mydb"' },
      { kind: 'shell', label: 'GitHub 연결', code: 'claude mcp add --transport http github https://api.githubcopilot.com/mcp/ \\\n  --header "Authorization: Bearer YOUR_GITHUB_PAT"' },
      { kind: 'shell', label: '연결 상태 확인', code: 'claude mcp list' },
      { kind: 'prompt', label: '연결한 데이터 사용', code: 'users 테이블에서 최근 7일 동안 가입한 사용자 수를 날짜별로 알려줘.' },
      { kind: 'file', label: '팀과 공유하는 설정', file: '.mcp.json', code: mcpJson }
    ]
  },
  'part2/screenshot': {
    docs: [{ title: '일반적인 워크플로우: 이미지와 파일 참조', page: 'common-workflows' }],
    examples: [
      { kind: 'prompt', label: '이미지를 붙여넣고 요청', code: '붙여넣은 Swagger 화면의 엔드포인트를 호출하는 클라이언트 함수를 작성해줘.\n화면에서 읽을 수 없는 필드는 추측하지 말고 물어봐.' },
      { kind: 'prompt', label: '문서 URL 참조', code: 'https://docs.stripe.com/api/payment_intents/create 문서를 읽고\n결제 생성 코드를 작성해줘. 재시도할 때 중복 결제가 생기지 않게 해줘.' },
      { kind: 'prompt', label: '저장소 파일 참조', code: '@src/services/user.ts 의 오류 처리를 @src/middlewares/error.ts 와 같은 방식으로 맞춰줘.' }
    ]
  },
  'part2/checklist': {
    docs: [
      { title: '체크포인트로 되돌리기', page: 'checkpointing' },
      { title: '모범 사례', page: 'best-practices' }
    ],
    examples: [
      { kind: 'prompt', label: '체크리스트 만들기', code: 'Sequelize를 Prisma로 옮기는 체크리스트를 MIGRATION.md에 작성해줘.\n항목마다 대상 파일과 완료를 확인하는 명령을 적어줘.\n코드는 아직 수정하지 마.' },
      { kind: 'prompt', label: '한 항목씩 진행하기', code: '@MIGRATION.md 에서 완료하지 않은 첫 항목만 진행해줘.\n확인 명령이 통과하면 체크하고 커밋한 뒤 멈춰줘.' },
      { kind: 'prompt', label: '독립된 작업을 병렬로 나누기', code: '/batch Sequelize 모델을 Prisma로 옮겨줘' }
    ]
  },
  'part2/commit': {
    docs: [
      { title: '일반적인 워크플로우: 풀 리퀘스트 만들기', page: 'common-workflows' },
      { title: '명령어: /code-review', page: 'commands' }
    ],
    examples: [
      { kind: 'prompt', label: '커밋 전 검토', code: '/code-review' },
      { kind: 'prompt', label: '커밋 요청', code: '변경 사항을 목적별로 나눠서 커밋해줘.\nConventional Commits 형식을 사용하고 본문에 변경 이유를 적어줘.' },
      { kind: 'prompt', label: 'PR 요청', code: '이 브랜치로 PR을 만들어줘.\n요약, 구현 내용, 실행한 테스트, 호환성에 영향을 주는 변경을 적어줘.\n실행하지 않은 테스트는 실행하지 않았다고 적어줘.' }
    ]
  },
  'part3/thinking': {
    docs: [{ title: '모델 설정: effort 수준 조정', page: 'model-config' }],
    examples: [
      { kind: 'shell', label: '높은 사고 수준으로 시작', code: 'claude --effort high' },
      { kind: 'prompt', label: '세션 중에 변경', code: '/effort xhigh' },
      { kind: 'prompt', label: '이번 요청만 깊게 생각하기', code: 'ultrathink\n인증, 결제, 주문 서비스의 분산 트랜잭션을 설계해줘.\nSAGA 방식의 보상 순서와 재시도할 때의 멱등성을 다루고,\n선택하지 않은 대안과 그 이유를 적어줘.' }
    ]
  },
  'part3/subagent': {
    docs: [{ title: '서브에이전트 만들기', page: 'sub-agents' }],
    examples: [
      { kind: 'prompt', label: '조사 작업을 병렬로 맡기기', code: '서브에이전트를 나눠서 다음을 동시에 조사해줘. 코드는 수정하지 마.\n- src/auth: 인증 흐름과 토큰 만료 처리\n- src/services: 외부 API 호출과 재시도 방식\n- tests: 테스트가 없는 핵심 경로\n결과를 우선순위 표 하나로 합쳐줘.' },
      { kind: 'file', label: '보안 검토 서브에이전트', file: '.claude/agents/security-reviewer.md', code: reviewerAgent },
      { kind: 'prompt', label: '정의한 서브에이전트 부르기', code: 'security-reviewer 서브에이전트로 이번 변경 사항을 검토해줘.' }
    ]
  },
  'part3/log': {
    docs: [{ title: '비대화형 실행: 데이터를 파이프로 전달하기', page: 'headless' }],
    examples: [
      { kind: 'shell', label: '최근 로그 분석', code: 'tail -n 500 /var/log/app.log | claude -p "반복되는 오류를 원인별로 묶어줘. 근거가 된 로그 줄을 인용하고 확실하지 않은 내용은 추정이라고 표시해줘."' },
      { kind: 'shell', label: '여러 서비스 로그를 함께 분석', code: 'for app in api-gateway auth-service payment-service; do\n  kubectl logs "deployment/$app" --since=10m --timestamps --prefix\ndone | claude -p "세 서비스의 로그를 시간순으로 맞춰서 실패한 요청의 흐름을 설명해줘."' }
    ]
  },
  'part3/headless': {
    docs: [
      { title: '비대화형으로 실행하기', page: 'headless' },
      { title: 'Claude Code GitHub Actions', page: 'github-actions' }
    ],
    examples: [
      { kind: 'shell', label: '변경 사항 리뷰를 파일로 저장', code: 'git diff main | claude -p "이 변경 사항에서 버그와 보안 문제를 찾아 파일과 줄 번호로 정리해줘." > review.md' },
      { kind: 'shell', label: '필요한 권한만 열어 린트 수정', code: 'claude -p "린트 오류를 고치고 다시 확인해줘." \\\n  --permission-mode acceptEdits \\\n  --allowedTools "Bash(npm run lint *)" \\\n  --max-turns 10' },
      { kind: 'file', label: 'PR 자동 리뷰 워크플로우', file: '.github/workflows/claude-review.yml', code: reviewWorkflow }
    ]
  },
  'part4/rag': {
    docs: [
      { title: '코드 인텔리전스 플러그인', page: 'plugins/code-intelligence' },
      { title: 'claude-context 저장소 (외부 오픈소스)', url: 'https://github.com/zilliztech/claude-context' }
    ],
    examples: [
      { kind: 'prompt', label: '추가 설정 없이 찾기', code: '결제가 실패했을 때 재시도하는 코드를 찾아줘.\n진입점부터 외부 호출까지 파일과 줄 번호로 설명해줘.' },
      { kind: 'prompt', label: '심볼 단위로 탐색하는 플러그인 설치', code: '/plugin install typescript-lsp@claude-plugins-official' },
      { kind: 'shell', label: '벡터 검색 서버 연결 (외부 서비스)', code: 'claude mcp add claude-context \\\n  -e OPENAI_API_KEY=your-openai-api-key \\\n  -e MILVUS_ADDRESS=your-zilliz-cloud-public-endpoint \\\n  -e MILVUS_TOKEN=your-zilliz-cloud-api-key \\\n  -- npx @zilliz/claude-context-mcp@latest' }
    ]
  },
  'part4/slash': {
    docs: [{ title: '스킬로 Claude 확장하기', page: 'skills' }],
    examples: [
      { kind: 'file', label: '리뷰 스킬 정의', file: '.claude/skills/api-review/SKILL.md', code: reviewSkill },
      { kind: 'prompt', label: '스킬 실행', code: '/api-review src/routes/users.ts' }
    ]
  },
  'part4/hooks': {
    docs: [
      { title: '훅으로 작업 자동화하기', page: 'hooks-guide' },
      { title: '훅 레퍼런스', page: 'hooks' }
    ],
    examples: [
      { kind: 'file', label: '훅 등록', file: '.claude/settings.json', code: hookSettings },
      { kind: 'file', label: '보호할 파일 검사', file: '.claude/hooks/protect-files.sh', code: protectScript },
      { kind: 'prompt', label: '등록된 훅 확인', code: '/hooks' }
    ]
  },
  'part4/template': {
    docs: [{ title: '플러그인 만들기', page: 'plugins/create' }],
    examples: [
      { kind: 'shell', label: '플러그인 폴더 만들기', code: 'mkdir -p team-backend/.claude-plugin team-backend/skills team-backend/hooks\ncp -R .claude/skills/. team-backend/skills/' },
      { kind: 'file', label: '플러그인 정보', file: 'team-backend/.claude-plugin/plugin.json', code: pluginManifest },
      { kind: 'shell', label: '검사하고 이번 세션에서 시험하기', code: 'claude plugin validate ./team-backend\nclaude --plugin-dir ./team-backend' }
    ]
  }
}

export const exampleCount = Object.values(TOPIC_EXAMPLES).reduce((sum, t) => sum + t.examples.length, 0)
