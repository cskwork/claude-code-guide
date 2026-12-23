// Command dictionary: everything a reader can type, press or put in a settings file.
// Each entry names the official page it was checked against (`doc`) and, when it is taught
// in the course, the topic that explains it (`topic`: "part/topic").
// `probe` is the exact text `npm run check:docs` looks for when it differs from `term`.

export const KINDS = [
  { id: 'shell', label: '터미널 명령', hint: '셸에서 실행합니다' },
  { id: 'flag', label: 'CLI 옵션', hint: 'claude 뒤에 붙입니다' },
  { id: 'slash', label: '슬래시 명령', hint: '세션 안에서 입력합니다' },
  { id: 'key', label: '단축키', hint: '세션 안에서 누릅니다' },
  { id: 'hook', label: '훅 이벤트', hint: 'settings.json의 hooks에 적습니다' },
  { id: 'file', label: '설정 파일', hint: '저장소나 홈 디렉터리에 둡니다' }
]

export const REFERENCE = [
  // Shell commands
  { kind: 'shell', term: 'claude', desc: '현재 디렉터리에서 대화형 세션을 시작합니다.', example: 'claude "이 프로젝트의 구조를 설명해줘"', doc: 'cli-reference', keywords: '시작 실행 start' },
  { kind: 'shell', term: 'claude -p', desc: '대화 화면 없이 한 번 답하고 종료합니다. 스크립트와 CI에서 사용합니다.', example: 'claude -p "이 함수가 하는 일을 설명해줘"', doc: 'headless', topic: 'part3/headless', keywords: 'print headless 비대화형 자동화' },
  { kind: 'shell', term: 'claude -c', desc: '현재 디렉터리에서 가장 최근에 진행한 대화를 이어갑니다.', example: 'claude -c', doc: 'cli-reference', keywords: 'continue 이어서 재개' },
  { kind: 'shell', term: 'claude -r', desc: '세션 ID나 이름으로 이전 대화를 다시 엽니다.', example: 'claude -r "auth-refactor"', doc: 'cli-reference', keywords: 'resume 재개 복원' },
  { kind: 'shell', term: 'claude mcp add', desc: 'MCP 서버를 등록해 외부 시스템을 연결합니다.', example: 'claude mcp add --transport http notion https://mcp.notion.com/mcp', doc: 'mcp', topic: 'part2/mcp', keywords: '연동 연결 데이터베이스 github' },
  { kind: 'shell', term: 'claude mcp list', desc: '등록한 MCP 서버와 연결 상태를 확인합니다.', example: 'claude mcp list', doc: 'mcp', topic: 'part2/mcp', keywords: '상태 확인' },
  { kind: 'shell', term: 'claude plugin validate', desc: '플러그인 매니페스트와 스킬 형식을 검사합니다.', example: 'claude plugin validate ./team-backend', doc: 'plugins/create', topic: 'part4/template', keywords: '플러그인 검증 배포' },
  { kind: 'shell', term: 'claude setup-token', desc: 'CI와 스크립트에서 쓸 장기 OAuth 토큰을 발급합니다. Claude 구독이 필요합니다.', example: 'claude setup-token', doc: 'cli-reference', topic: 'part3/headless', keywords: '인증 토큰 ci 로그인' },
  { kind: 'shell', term: 'claude update', desc: '최신 버전으로 업데이트합니다.', example: 'claude update', doc: 'cli-reference', keywords: '버전 갱신 업그레이드' },

  // CLI flags
  { kind: 'flag', term: '--permission-mode', desc: '권한 모드를 정해 시작합니다. default, acceptEdits, plan, auto, dontAsk, bypassPermissions 중에서 고릅니다.', example: 'claude --permission-mode plan', doc: 'permission-modes', topic: 'part1/planning', keywords: '계획 플랜 권한 승인' },
  { kind: 'flag', term: '--worktree', alias: '-w', desc: '별도 git worktree와 브랜치에서 세션을 시작해 파일 충돌을 막습니다.', example: 'claude --worktree user-api', doc: 'worktrees', topic: 'part1/multiinstance', keywords: '병렬 동시 브랜치 격리' },
  { kind: 'flag', term: '--effort', desc: '이번 세션의 사고 수준을 정합니다. low, medium, high, xhigh, max 가운데 모델이 지원하는 값을 씁니다.', example: 'claude --effort high', doc: 'model-config', topic: 'part3/thinking', keywords: '추론 생각 thinking 깊이' },
  { kind: 'flag', term: '--model', desc: '이번 세션에서 사용할 모델을 고릅니다.', example: 'claude --model opus', doc: 'cli-reference', keywords: '모델 opus sonnet haiku' },
  { kind: 'flag', term: '--allowedTools', desc: '확인 없이 실행해도 되는 도구를 지정합니다. 비대화형 실행에서 필요한 권한만 열 때 씁니다.', example: 'claude -p "테스트를 실행하고 결과를 요약해줘" --allowedTools "Bash(npm test *)"', doc: 'cli-reference', topic: 'part3/headless', keywords: '권한 허용 도구' },
  { kind: 'flag', term: '--output-format', desc: '비대화형 실행의 출력 형식을 text, json, stream-json 중에서 고릅니다.', example: 'claude -p "이 프로젝트를 요약해줘" --output-format json', doc: 'headless', topic: 'part3/headless', keywords: 'json 출력 파싱' },
  { kind: 'flag', term: '--json-schema', desc: '지정한 JSON 스키마에 맞는 결과를 structured_output 필드로 받습니다.', example: `claude -p "auth.py의 함수 이름을 뽑아줘" --output-format json --json-schema '{"type":"object","properties":{"functions":{"type":"array","items":{"type":"string"}}},"required":["functions"]}'`, doc: 'headless', topic: 'part3/headless', keywords: '구조화 스키마' },
  { kind: 'flag', term: '--max-turns', desc: '비대화형 실행에서 에이전트가 진행할 수 있는 턴 수를 제한합니다.', example: 'claude -p "린트 오류를 고쳐줘" --max-turns 10', doc: 'cli-reference', topic: 'part3/headless', keywords: '제한 비용 한도' },
  { kind: 'flag', term: '--max-budget-usd', desc: '예상 API 비용이 이 금액에 도달하면 비대화형 실행을 멈춥니다.', example: 'claude -p "변경 사항을 리뷰해줘" --max-budget-usd 5', doc: 'cli-reference', topic: 'part3/headless', keywords: '비용 예산 한도' },
  { kind: 'flag', term: '--bare', desc: '훅, 스킬, MCP 서버, CLAUDE.md를 자동으로 불러오지 않고 빠르게 시작합니다. 구독 로그인 대신 ANTHROPIC_API_KEY가 필요합니다.', example: 'claude --bare -p "README.md를 요약해줘" --allowedTools "Read"', doc: 'headless', topic: 'part3/headless', keywords: 'ci 빠른 최소' },
  { kind: 'flag', term: '--append-system-prompt', desc: '기본 시스템 프롬프트 뒤에 지시를 덧붙입니다.', example: 'claude --append-system-prompt "답변은 한국어로 작성한다"', doc: 'cli-reference', keywords: '지시 규칙' },
  { kind: 'flag', term: '--mcp-config', desc: 'JSON 파일이나 문자열에 적힌 MCP 서버를 이번 세션에 불러옵니다.', example: 'claude --mcp-config ./mcp.json', doc: 'cli-reference', topic: 'part2/mcp', keywords: '설정' },
  { kind: 'flag', term: '--plugin-dir', desc: '설치하지 않은 플러그인을 이번 세션에만 불러와 시험합니다.', example: 'claude --plugin-dir ./team-backend', doc: 'plugins/create', topic: 'part4/template', keywords: '플러그인 테스트 개발' },
  { kind: 'flag', term: '--from-pr', desc: '특정 풀 리퀘스트에 연결된 세션만 골라 보여줍니다.', example: 'claude --from-pr 123', doc: 'cli-reference', topic: 'part2/commit', keywords: 'pr 풀리퀘스트 재개' },

  // Slash commands
  { kind: 'slash', term: '/init', desc: '코드베이스를 분석해 CLAUDE.md 초안을 만듭니다. 이미 있으면 개선점을 제안합니다.', doc: 'memory', topic: 'part1/conventions', keywords: '초기화 규칙 claude.md' },
  { kind: 'slash', term: '/plan', desc: '작업 전에 계획을 먼저 작성하게 합니다. 뒤에 작업 설명을 붙일 수 있습니다. 계획이 사이드바에 열리는 세션에서는 현재 권한 모드가 유지되므로 파일이 수정될 수 있습니다.', example: '/plan 결제 모듈을 별도 서비스로 분리', doc: 'commands', topic: 'part1/planning', keywords: '계획 플랜 설계' },
  { kind: 'slash', term: '/memory', desc: 'CLAUDE.md 파일을 편집하고 자동 메모리를 관리합니다.', doc: 'commands', topic: 'part1/conventions', keywords: '기억 규칙 메모리' },
  { kind: 'slash', term: '/mcp', desc: 'MCP 서버의 연결 상태를 보고 OAuth 로그인을 진행합니다.', doc: 'commands', topic: 'part2/mcp', keywords: '연동 인증 상태' },
  { kind: 'slash', term: '/effort', desc: '사고 수준을 바꿉니다. 값을 생략하면 슬라이더가 열립니다.', example: '/effort high', doc: 'model-config', topic: 'part3/thinking', keywords: '추론 생각 thinking 깊이' },
  { kind: 'slash', term: '/model', desc: '사용할 모델을 바꾸고 새 세션의 기본값으로 저장합니다.', example: '/model opus', doc: 'commands', keywords: '모델 전환' },
  { kind: 'slash', term: '/hooks', desc: '등록된 훅을 이벤트별로 확인합니다.', doc: 'commands', topic: 'part4/hooks', keywords: '훅 확인 자동화' },
  { kind: 'slash', term: '/skills', desc: '사용할 수 있는 스킬을 나열합니다.', doc: 'commands', topic: 'part4/slash', keywords: '스킬 목록 커스텀 명령' },
  { kind: 'slash', term: '/permissions', desc: '도구별 허용, 확인, 거부 규칙을 관리합니다.', doc: 'commands', topic: 'part4/hooks', keywords: '권한 허용 차단' },
  { kind: 'slash', term: '/code-review', desc: '현재 변경 사항이나 지정한 PR에서 버그를 찾습니다. --fix를 붙이면 수정까지 적용합니다.', example: '/code-review high --fix', doc: 'commands', topic: 'part2/commit', keywords: '리뷰 버그 검토 pr' },
  { kind: 'slash', term: '/security-review', desc: '현재 브랜치의 변경 사항에서 보안 취약점을 찾습니다.', doc: 'commands', topic: 'part4/slash', keywords: '보안 취약점 owasp' },
  { kind: 'slash', term: '/simplify', desc: '변경한 코드를 재사용과 단순화 관점에서 검토하고 정리합니다.', doc: 'commands', keywords: '정리 리팩토링' },
  { kind: 'slash', term: '/batch', desc: '큰 변경을 독립적인 작업 단위로 나눠 병렬로 진행합니다.', example: '/batch Sequelize 모델을 Prisma로 옮겨줘', doc: 'commands', topic: 'part2/checklist', keywords: '마이그레이션 병렬 대규모' },
  { kind: 'slash', term: '/diff', desc: '작업 트리의 변경 사항을 검토합니다.', doc: 'commands', topic: 'part2/commit', keywords: '변경 비교' },
  { kind: 'slash', term: '/rewind', desc: '대화나 코드를 이전 시점으로 되돌립니다.', doc: 'checkpointing', topic: 'part2/checklist', keywords: '되돌리기 복구 undo checkpoint' },
  { kind: 'slash', term: '/compact', desc: '지금까지의 대화를 요약해 컨텍스트 공간을 확보합니다.', example: '/compact API 변경 내용 위주로 요약', doc: 'commands', keywords: '요약 토큰 압축' },
  { kind: 'slash', term: '/clear', desc: '컨텍스트를 비우고 새 대화를 시작합니다.', doc: 'commands', keywords: '초기화 새 대화 토큰' },
  { kind: 'slash', term: '/context', desc: '컨텍스트 사용량을 항목별로 보여줍니다.', doc: 'commands', keywords: '토큰 사용량' },
  { kind: 'slash', term: '/usage', desc: '세션 비용과 요금제 사용 한도를 확인합니다. /cost로도 열 수 있습니다.', doc: 'commands', keywords: '비용 cost 한도 토큰' },
  { kind: 'slash', term: '/resume', desc: '이전 대화를 골라 이어서 진행합니다.', doc: 'commands', keywords: '재개 이어서 세션' },
  { kind: 'slash', term: '/tasks', desc: '백그라운드 작업과 서브에이전트를 확인하고 관리합니다.', doc: 'commands', topic: 'part3/subagent', keywords: '백그라운드 서브에이전트' },
  { kind: 'slash', term: '/install-github-app', desc: 'GitHub 앱과 Actions 워크플로우, 인증 시크릿을 안내에 따라 설정합니다.', doc: 'github-actions', topic: 'part3/headless', keywords: 'github actions ci 설정' },
  { kind: 'slash', term: '/plugin', desc: '플러그인을 찾고 설치하고 관리합니다.', example: '/plugin install typescript-lsp@claude-plugins-official', doc: 'commands', topic: 'part4/rag', keywords: '플러그인 설치 마켓플레이스 lsp' },
  { kind: 'slash', term: '/doctor', desc: '설치 상태와 설정 문제를 진단하고 해결 방법을 제안합니다.', doc: 'commands', keywords: '오류 진단 문제 해결' },
  { kind: 'slash', term: '/help', desc: '사용할 수 있는 명령과 도움말을 봅니다.', doc: 'commands', keywords: '도움말' },

  // Keys
  { kind: 'key', term: 'Shift+Tab', desc: '권한 모드를 차례로 바꿉니다. Plan Mode로도 이 키로 전환합니다.', doc: 'interactive-mode', topic: 'part1/planning', keywords: '계획 플랜 권한 모드 전환' },
  { kind: 'key', term: 'Esc', desc: '진행 중인 응답이나 도구 실행을 멈춥니다. 그때까지 한 작업은 남습니다.', doc: 'interactive-mode', keywords: '중단 취소 멈춤' },
  { kind: 'key', term: 'Esc Esc', probe: '`Esc` + `Esc`', desc: '입력창이 비어 있을 때 되돌리기 메뉴를 엽니다. 입력한 내용이 있으면 입력창을 비웁니다.', doc: 'interactive-mode', topic: 'part2/checklist', keywords: '되돌리기 rewind 복구' },
  { kind: 'key', term: 'Ctrl+V', desc: '클립보드 이미지를 붙여넣습니다. iTerm2에서는 Cmd+V, Windows와 WSL에서는 Alt+V도 씁니다.', doc: 'interactive-mode', topic: 'part2/screenshot', keywords: '스크린샷 이미지 붙여넣기' },
  { kind: 'key', term: 'Ctrl+B', desc: '실행 중인 명령이나 에이전트를 백그라운드로 보냅니다. tmux에서는 두 번 누릅니다.', doc: 'interactive-mode', topic: 'part3/subagent', keywords: '백그라운드' },
  { kind: 'key', term: 'Ctrl+T', desc: 'Claude의 작업 체크리스트를 표시하거나 숨깁니다.', doc: 'interactive-mode', topic: 'part2/checklist', keywords: '할 일 체크리스트 todo' },
  { kind: 'key', term: 'Ctrl+O', desc: '도구 사용 내역을 포함한 자세한 대화 기록을 엽니다.', doc: 'interactive-mode', keywords: '로그 기록 상세' },
  { kind: 'key', term: 'Ctrl+G', desc: '프롬프트를 기본 텍스트 편집기에서 작성합니다.', doc: 'interactive-mode', keywords: '편집기 긴 프롬프트' },
  { kind: 'key', term: '@', desc: '파일이나 디렉터리 경로를 자동 완성해 프롬프트에 포함합니다.', example: '@src/services/user.ts의 흐름을 설명해줘', doc: 'interactive-mode', topic: 'part2/screenshot', keywords: '파일 참조 멘션 경로' },
  { kind: 'key', term: '!', desc: '입력 맨 앞에 쓰면 셸 명령을 바로 실행하고 출력을 대화에 추가합니다.', example: '! npm test', doc: 'interactive-mode', keywords: '셸 bash 명령 실행' },

  // Hook events
  { kind: 'hook', term: 'PreToolUse', desc: '도구를 실행하기 직전에 동작합니다. 종료 코드 2로 끝나면 실행을 막습니다.', doc: 'hooks', topic: 'part4/hooks', keywords: '차단 보호 검사 .env' },
  { kind: 'hook', term: 'PostToolUse', desc: '도구 실행이 성공한 뒤에 동작합니다. 수정한 파일을 포맷팅할 때 씁니다.', doc: 'hooks', topic: 'part4/hooks', keywords: '포맷 prettier 후처리' },
  { kind: 'hook', term: 'UserPromptSubmit', desc: '프롬프트를 처리하기 전에 동작합니다. 맥락을 추가하거나 전송을 막을 수 있습니다.', doc: 'hooks', topic: 'part4/hooks', keywords: '프롬프트 입력 검사' },
  { kind: 'hook', term: 'Stop', probe: '`Stop`', desc: 'Claude가 응답을 마칠 때 동작합니다. decision이 block인 JSON을 출력하면 작업을 계속하게 합니다.', doc: 'hooks', topic: 'part4/hooks', keywords: '완료 테스트 검증' },
  { kind: 'hook', term: 'SessionStart', desc: '세션을 시작하거나 재개할 때 동작합니다.', doc: 'hooks', keywords: '시작 환경 변수' },
  { kind: 'hook', term: 'Notification', desc: 'Claude Code가 알림을 보낼 때 동작합니다. 데스크톱 알림에 연결할 수 있습니다.', doc: 'hooks', keywords: '알림 데스크톱' },
  { kind: 'hook', term: 'SubagentStop', desc: '서브에이전트가 끝났을 때 동작합니다.', doc: 'hooks', topic: 'part3/subagent', keywords: '서브에이전트 완료' },
  { kind: 'hook', term: 'PreCompact', desc: '대화를 압축하기 전에 동작합니다.', doc: 'hooks', keywords: '압축 요약 컨텍스트' },

  // Files
  { kind: 'file', term: 'CLAUDE.md', desc: '세션을 시작할 때마다 읽는 프로젝트 지침입니다. 한 파일을 200줄 아래로 유지하는 것이 좋습니다.', doc: 'memory', topic: 'part1/conventions', keywords: '규칙 컨벤션 지침 메모리' },
  { kind: 'file', term: 'CLAUDE.local.md', desc: '나만 쓰는 프로젝트 지침입니다. .gitignore에 추가해 둡니다.', doc: 'memory', topic: 'part1/conventions', keywords: '개인 설정 로컬' },
  { kind: 'file', term: 'AGENTS.md', desc: '다른 코딩 에이전트와 함께 쓰는 지침입니다. 작업 디렉터리와 그 상위에 CLAUDE.md나 CLAUDE.local.md가 없을 때 대신 읽습니다.', doc: 'memory', topic: 'part1/conventions', keywords: '에이전트 공용 지침' },
  { kind: 'file', term: '.claude/settings.json', desc: '팀이 함께 쓰는 권한 규칙과 훅을 담습니다. git에 커밋합니다.', doc: 'settings', topic: 'part4/hooks', keywords: '설정 권한 훅 팀' },
  { kind: 'file', term: '.claude/settings.local.json', desc: '이 저장소에서 나에게만 적용하는 설정입니다.', doc: 'settings', topic: 'part4/hooks', keywords: '개인 로컬 설정' },
  { kind: 'file', term: '.claude/skills/<이름>/SKILL.md', probe: '.claude/skills/', desc: '/이름으로 부르는 재사용 지침입니다. 기존 .claude/commands/ 파일도 계속 동작합니다.', doc: 'skills', topic: 'part4/slash', keywords: '스킬 커스텀 명령 slash command' },
  { kind: 'file', term: '.claude/agents/<이름>.md', probe: '.claude/agents/', desc: '역할과 허용 도구를 정한 서브에이전트 정의입니다.', doc: 'sub-agents', topic: 'part3/subagent', keywords: '서브에이전트 정의' },
  { kind: 'file', term: '.mcp.json', desc: '팀이 함께 쓰는 MCP 서버 목록입니다. ${VAR}로 환경 변수를 참조할 수 있습니다.', doc: 'mcp', topic: 'part2/mcp', keywords: '연동 공유 project scope' }
]
