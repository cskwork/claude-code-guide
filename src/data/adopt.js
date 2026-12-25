// What a team lead needs before adopting Claude Code: benefits, risks and a small first step.
// Every fact comes from the official page named in `docs`; `npm run check:docs` checks that the pages exist.
// `keywords` feed the site search (src/data/guides.js).

export const BENEFITS = [
  {
    id: 'tests',
    title: '테스트를 돌려 가며 고칩니다',
    body: '테스트를 작성하고 실행한 뒤 실패한 부분까지 이어서 수정합니다. 개발자는 결과를 검토하는 데 시간을 씁니다.',
    topic: 'part1/tdd',
    docs: ['overview'],
    keywords: '테스트 품질'
  },
  {
    id: 'pr',
    title: '커밋과 PR까지 이어서 합니다',
    body: '바뀐 코드로 커밋 메시지를 쓰고 브랜치와 PR을 만듭니다. 반복해서 하던 정리 작업이 줄어듭니다.',
    topic: 'part2/commit',
    docs: ['overview'],
    keywords: '반복 작업 자동화'
  },
  {
    id: 'rules',
    title: '팀 규칙을 저장소에 담아 함께 씁니다',
    body: 'CLAUDE.md, 스킬, 훅을 커밋하면 팀원 모두가 같은 지침과 검사로 일합니다.',
    topic: 'part1/conventions',
    docs: ['memory'],
    keywords: '표준화 공유 규칙'
  }
]

export const RISKS = [
  {
    id: 'data',
    title: '코드 일부가 회사 밖으로 전송됩니다',
    body: 'Claude Code는 개발자 PC에서 실행되지만 프롬프트와 모델 응답은 네트워크로 오갑니다. Claude가 읽은 코드도 프롬프트에 들어갑니다. Team, Enterprise, API 계정의 데이터는 따로 동의하지 않으면 학습에 쓰지 않고 기본 30일 동안 보관합니다. 개인 요금제는 학습 허용 설정이 켜져 있으면 학습에 쓰고 5년 동안 보관합니다.',
    reduce: '개인 계정 대신 회사 계정을 쓰고, .env 같은 비밀 파일은 읽지 못하게 막습니다.',
    docs: ['data-usage'],
    keywords: '보안 개인정보 유출 외부 전송 학습 보관 정책 데이터'
  },
  {
    id: 'cost',
    title: '비용이 사람마다 크게 다릅니다',
    body: '공식 문서가 밝힌 기업 평균은 개발자 한 명당 사용한 날 하루 약 13달러, 한 달 150~250달러입니다. 사용자의 90%는 하루 30달러보다 적게 씁니다. 모델, 저장소 크기, 동시에 실행하는 세션 수에 따라 달라집니다.',
    reduce: '소수 인원으로 먼저 써서 우리 팀의 기준을 재고, 관리자 화면에서 지출 한도를 정합니다.',
    docs: ['costs'],
    keywords: '비용 요금 가격 예산 한도 달러 돈'
  },
  {
    id: 'mistakes',
    title: '잘못된 수정이나 명령을 실행할 수 있습니다',
    body: '터미널 세션은 기본으로 auto 모드에서 시작합니다. 사람 대신 별도의 모델이 작업을 검토하고, 위험하다고 판단한 작업을 막습니다. 제안된 코드와 명령이 안전한지 확인할 책임은 사용자에게 있습니다.',
    reduce: '처음에는 settings.json의 permissions.defaultMode를 default로 정해 수정과 명령을 사람이 승인하고, 변경은 브랜치, 테스트, 코드 리뷰를 거쳐 병합합니다. VS Code 확장은 저장소의 이 설정을 읽지 않으므로 VS Code 사용자 설정에서 따로 정합니다.',
    docs: ['security', 'permission-modes'],
    keywords: '보안 실수 오류 사고 권한 승인 책임'
  }
]

export const PILOT = [
  { title: '계정과 데이터 정책을 정합니다', body: '회사 계정의 종류, 보관 기간, 사용해도 되는 저장소를 보안 담당자와 확인합니다.' },
  { title: '저장소 하나에 설정을 넣습니다', body: '사람이 승인하는 모드, 권한 규칙, 테스트 훅을 커밋해서 시범 인원이 같은 조건으로 씁니다.' },
  { title: '비용과 결과를 재고 결정합니다', body: '지출, 리뷰에 걸린 시간, 되돌린 변경을 기록하고 도입 전과 비교합니다.' }
]

// Options the page's link switches on in 설정 만들기. They must produce what the text above recommends.
export const PILOT_OPTIONS = 'protect,approve,verify'

// Plain text for a meeting note or a messenger.
export function adoptSummary(url) {
  const list = (items) => items.map((i) => `- ${i}`)
  return [
    'Claude Code 팀 도입 검토',
    '',
    '장점',
    ...list(BENEFITS.map((b) => `${b.title}. ${b.body}`)),
    '',
    '위험과 줄이는 방법',
    ...RISKS.flatMap((r) => [`- ${r.title}. ${r.body}`, `  줄이는 방법: ${r.reduce}`]),
    '',
    '시작 순서',
    ...PILOT.map((p, i) => `${i + 1}. ${p.title}. ${p.body}`),
    '',
    `출처와 자세한 내용: ${url}`
  ].join('\n')
}
