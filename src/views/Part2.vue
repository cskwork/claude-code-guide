<script setup>
import PartLayout from '../components/PartLayout.vue'
import TopicPanel from '../components/TopicPanel.vue'
import Tip from '../components/Tip.vue'

const commitTypes = [
  { type: 'feat', label: '새로운 기능' },
  { type: 'fix', label: '버그 수정' },
  { type: 'refactor', label: '리팩토링' },
  { type: 'test', label: '테스트 추가' },
  { type: 'docs', label: '문서 업데이트' },
  { type: 'chore', label: '빌드, 설정 변경' }
]
</script>

<template>
  <PartLayout part-id="part2" v-slot="{ active }">
    <div v-show="active === 'mcp'">
      <TopicPanel topic="part2/mcp" title="Model Context Protocol (MCP)" sub="Claude를 데이터베이스, GitHub, 사내 도구와 연결합니다.">
        <h3 class="section-title">복사해서 붙여넣던 정보를 직접 조회합니다</h3>
        <p class="prose-ko">
          MCP 서버를 등록하면 Claude가 스키마를 확인하고, 데이터를 조회하고, 이슈와 PR을 다룰 수 있습니다.
          등록한 뒤에는 세션에서 <code class="inline-code">/mcp</code>를 열어 연결 상태를 확인하세요.
        </p>
        <dl class="spec mt-8">
          <div>
            <dt>원격 서버</dt>
            <dd><code class="inline-code">--transport http</code>와 주소로 등록합니다. 로그인이 필요한 서버는 <code class="inline-code">/mcp</code>에서 인증합니다.</dd>
          </div>
          <div>
            <dt>로컬 서버</dt>
            <dd><code class="inline-code">--</code> 뒤에 서버를 실행하는 명령을 적습니다. 그 앞은 Claude Code의 옵션입니다.</dd>
          </div>
          <div>
            <dt>적용 범위</dt>
            <dd>기본값은 이 프로젝트의 나에게만 적용됩니다. 팀과 공유하려면 <code class="inline-code">.mcp.json</code>에 적고, 토큰은 환경 변수로 참조하세요.</dd>
          </div>
        </dl>
        <Tip label="주의" tone="warn">
          데이터베이스에는 읽기 전용 계정으로 연결하세요. 연결한 계정이 할 수 있는 일은 Claude도 할 수 있습니다.
        </Tip>
      </TopicPanel>
    </div>

    <div v-show="active === 'screenshot'">
      <TopicPanel topic="part2/screenshot" title="Screenshot & URL 컨텍스트" sub="말로 설명하기 어려운 정보를 그대로 전달합니다.">
        <h3 class="section-title">전달하는 방법</h3>
        <dl class="spec">
          <div>
            <dt>이미지</dt>
            <dd>파일을 창으로 끌어다 놓거나 <kbd class="inline-code">Ctrl+V</kbd>로 붙여넣습니다. Windows와 WSL에서는 <kbd class="inline-code">Alt+V</kbd>를 씁니다. 이미지 파일 경로를 적어도 됩니다.</dd>
          </div>
          <div>
            <dt>문서 URL</dt>
            <dd>주소를 프롬프트에 적으면 Claude가 페이지를 읽습니다. 버전이 자주 바뀌는 라이브러리는 문서 주소를 함께 주세요.</dd>
          </div>
          <div>
            <dt>저장소 파일</dt>
            <dd><code class="inline-code">@</code>를 입력하고 경로를 고르면 파일 내용이 대화에 포함됩니다.</dd>
          </div>
        </dl>
        <h3 class="section-title">이미지가 유용한 경우</h3>
        <ul class="bullets space-y-2.5 text-base text-ink-soft">
          <li>Swagger 화면처럼 표와 구조가 함께 있는 문서</li>
          <li>ERD나 아키텍처 다이어그램</li>
          <li>텍스트로 복사할 수 없는 모니터링 화면</li>
        </ul>
        <Tip label="팁">
          스택 트레이스처럼 복사할 수 있는 내용은 텍스트로 붙여넣으세요. 글자를 잘못 읽을 가능성이 없고 검색하기도 쉽습니다.
        </Tip>
      </TopicPanel>
    </div>

    <div v-show="active === 'checklist'">
      <TopicPanel topic="part2/checklist" title="체크리스트 기반 마이그레이션" sub="큰 변경을 확인할 수 있는 작은 단위로 나눠 진행합니다.">
        <h3 class="section-title">체크리스트를 파일로 남기세요</h3>
        <p class="prose-ko">
          대화는 길어지면 요약되지만 파일은 그대로 남습니다. 저장소에 체크리스트를 두면 세션이 끊겨도
          다음 세션이 같은 지점에서 이어갈 수 있습니다.
        </p>
        <dl class="spec mt-8">
          <div>
            <dt>좋은 항목</dt>
            <dd>대상 파일과 완료를 확인하는 명령이 함께 적혀 있습니다. 예를 들면 “User 모델 전환, <code class="inline-code">npm test -- user</code> 통과”입니다.</dd>
          </div>
          <div>
            <dt>커밋 단위</dt>
            <dd>항목 하나를 커밋 하나로 만들면 문제가 생겼을 때 해당 단계만 되돌릴 수 있습니다.</dd>
          </div>
          <div>
            <dt>방금 한 편집 되돌리기</dt>
            <dd><code class="inline-code">/rewind</code>로 Claude가 편집하기 전 시점으로 돌아갑니다. 셸 명령만으로 바뀐 파일은 추적하지 않으므로 커밋을 함께 사용하세요.</dd>
          </div>
        </dl>
        <Tip label="병렬 진행">
          서로 의존하지 않는 항목이 많다면 <code class="inline-code">/batch</code>로 작업을 나눌 수 있습니다. 공통 스키마를 바꾸는 항목은 먼저 끝내세요.
        </Tip>
      </TopicPanel>
    </div>

    <div v-show="active === 'commit'">
      <TopicPanel topic="part2/commit" title="자동 커밋 & PR 생성" sub="변경을 검토한 뒤 커밋 메시지와 PR 설명을 만들게 합니다.">
        <h3 class="section-title">형식을 지정하세요</h3>
        <p class="prose-ko">
          Claude는 저장소의 기존 커밋과 지침을 참고합니다. 팀이 Conventional Commits를 쓴다면
          CLAUDE.md에 적거나 요청할 때 지정하세요.
        </p>
        <div class="mt-5 rounded-xl bg-case px-5 py-5">
          <code class="text-[0.9375rem] font-semibold text-mod">type(scope): subject</code>
          <dl class="mt-4 grid gap-x-8 gap-y-2.5 text-[0.9375rem] sm:grid-cols-2">
            <div v-for="c in commitTypes" :key="c.type" class="flex items-baseline gap-3">
              <dt><code class="key legend min-w-[80px] px-2 py-1 !text-sm !normal-case [--travel:2px]">{{ c.type }}</code></dt>
              <dd class="text-ink-soft">{{ c.label }}</dd>
            </div>
          </dl>
        </div>
        <h3 class="section-title">PR 설명에 넣을 내용</h3>
        <ul class="bullets space-y-2.5 text-base text-ink-soft">
          <li>무엇을 왜 바꿨는지 두세 문장으로 요약합니다.</li>
          <li>리뷰어가 먼저 봐야 하는 파일과 결정 사항을 적습니다.</li>
          <li>실행한 테스트와 실행하지 않은 테스트를 구분합니다.</li>
          <li>API나 데이터 형식의 호환성에 영향을 주는지 밝힙니다.</li>
        </ul>
        <Tip label="준비">
          GitHub에서 PR을 만들려면 GitHub CLI인 <code class="inline-code">gh</code>를 설치하고 로그인해 두세요. 만들어진 설명은 제출하기 전에 직접 읽어야 합니다.
        </Tip>
      </TopicPanel>
    </div>
  </PartLayout>
</template>
