<script setup>
import PartLayout from '../components/PartLayout.vue'
import TopicPanel from '../components/TopicPanel.vue'
import Tip from '../components/Tip.vue'

const tddSteps = [
  { title: '테스트 먼저 작성', body: '요구사항을 입력과 기대 결과로 적고 테스트만 요청합니다. 구현은 아직 하지 말라고 분명히 적으세요.' },
  { title: '실패 확인', body: '기능이 없어서 실패하는지 확인합니다. 설정 오류로 실패한 테스트는 아무것도 증명하지 못합니다.' },
  { title: '구현 요청', body: '테스트를 수정하지 말고 통과시켜 달라고 요청합니다. Claude가 직접 테스트를 실행하며 고칩니다.' },
  { title: '리팩토링', body: '테스트가 통과하는 상태를 유지하면서 중복을 제거하고 이름을 다듬습니다.' }
]
</script>

<template>
  <PartLayout part-id="part1" v-slot="{ active }">
    <div v-show="active === 'multiinstance'">
      <TopicPanel topic="part1/multiinstance" title="Multi-instance 병렬 개발" sub="터미널을 여러 개 열고 세션마다 다른 작업을 맡깁니다.">
        <h3 class="section-title">세션마다 작업 폴더를 나누세요</h3>
        <p class="prose-ko">
          같은 폴더에서 Claude를 두 개 실행하면 서로의 수정 사항을 덮어쓸 수 있습니다.
          <code class="inline-code">--worktree</code> 옵션을 쓰면 세션마다 별도의 git worktree와 브랜치가 생겨서
          파일이 충돌하지 않습니다.
        </p>
        <dl class="spec mt-8">
          <div>
            <dt>작업 폴더</dt>
            <dd><code class="inline-code">.claude/worktrees/&lt;이름&gt;/</code>에 생깁니다. 이 경로를 <code class="inline-code">.gitignore</code>에 추가하세요.</dd>
          </div>
          <div>
            <dt>브랜치</dt>
            <dd><code class="inline-code">worktree-&lt;이름&gt;</code> 브랜치에서 작업하고, 끝나면 평소처럼 병합합니다.</dd>
          </div>
          <div>
            <dt>개발 환경</dt>
            <dd>새로 체크아웃한 폴더이므로 의존성을 다시 설치해야 합니다. <code class="inline-code">.env</code>처럼 git이 무시하는 파일은 <code class="inline-code">.worktreeinclude</code>에 적으면 함께 복사됩니다.</dd>
          </div>
        </dl>
        <Tip label="맥락">
          세션은 서로의 대화를 공유하지 않습니다. API 계약처럼 함께 지켜야 하는 내용은 파일로 적어서 두 세션이 모두 읽게 하세요.
        </Tip>
      </TopicPanel>
    </div>

    <div v-show="active === 'tdd'">
      <TopicPanel topic="part1/tdd" title="TDD 워크플로우" sub="테스트가 있으면 Claude가 자기 작업을 스스로 확인할 수 있습니다.">
        <ol class="spec">
          <li v-for="(step, i) in tddSteps" :key="step.title">
            <h3 class="flex items-center gap-2.5">
              <span class="key key-mod legend h-7 w-7 !text-sm text-enter [--travel:2px]">{{ i + 1 }}</span>
              {{ step.title }}
            </h3>
            <p class="mt-2">{{ step.body }}</p>
          </li>
        </ol>
        <Tip label="확인">
          구현을 요청한 뒤에는 테스트 파일이 바뀌지 않았는지 <code class="inline-code">/diff</code>로 확인하세요. 테스트를 느슨하게 고쳐서 통과시키는 일을 막을 수 있습니다.
        </Tip>
      </TopicPanel>
    </div>

    <div v-show="active === 'conventions'">
      <TopicPanel topic="part1/conventions" title="프로젝트 규칙 (CLAUDE.md)" sub="매번 설명하던 명령어와 팀 규칙을 파일 하나에 적어 둡니다.">
        <h3 class="section-title">CLAUDE.md는 세션마다 읽는 지침입니다</h3>
        <p class="prose-ko">
          프로젝트 루트에 <code class="inline-code">CLAUDE.md</code>를 두면 Claude가 세션을 시작할 때마다 읽습니다.
          대소문자를 구분하는 환경이 있으므로 파일 이름은 대문자로 적으세요.
        </p>
        <dl class="spec mt-8">
          <div>
            <dt>적으면 좋은 내용</dt>
            <dd>테스트와 빌드 명령어, 폴더의 역할, 코드만 봐서는 알 수 없는 팀 규칙을 적습니다.</dd>
          </div>
          <div>
            <dt>길이</dt>
            <dd>한 파일을 200줄 아래로 유지하세요. 길어질수록 지침을 지키는 비율이 떨어집니다.</dd>
          </div>
          <div>
            <dt>개인 설정</dt>
            <dd>나만 쓰는 내용은 <code class="inline-code">CLAUDE.local.md</code>에 적고 git에서 제외합니다.</dd>
          </div>
          <div>
            <dt>AGENTS.md</dt>
            <dd>작업 폴더와 상위 폴더에 CLAUDE.md나 CLAUDE.local.md가 없으면 <code class="inline-code">AGENTS.md</code>를 대신 읽습니다.</dd>
          </div>
        </dl>
        <Tip label="한계">
          CLAUDE.md는 지침이지 강제 장치가 아닙니다. 반드시 지켜야 하는 규칙은 Part 4에서 다루는 훅이나 권한 규칙으로 막으세요.
        </Tip>
      </TopicPanel>
    </div>

    <div v-show="active === 'planning'">
      <TopicPanel topic="part1/planning" title="Plan Mode" sub="코드를 수정하기 전에 조사 결과와 계획을 먼저 받아 검토합니다.">
        <h3 class="section-title">계획이 필요한 작업</h3>
        <p class="prose-ko">
          여러 파일을 바꾸거나, 되돌리기 어렵거나, 접근 방법이 확실하지 않은 작업에 사용하세요.
          Claude는 파일을 읽고 계획을 작성하며, 승인하기 전에는 보통 파일을 수정하지 않습니다.
        </p>
        <dl class="spec mt-8">
          <div>
            <dt>세션 중에 전환</dt>
            <dd><kbd class="inline-code">Shift+Tab</kbd>을 눌러 상태 표시줄에 plan mode가 나타날 때까지 모드를 바꿉니다.</dd>
          </div>
          <div>
            <dt>요청 하나에만 적용</dt>
            <dd>프롬프트를 <code class="inline-code">/plan</code>으로 시작합니다.</dd>
          </div>
          <div>
            <dt>검토할 내용</dt>
            <dd>영향받는 파일, 작업 순서, 검증 방법, 되돌리는 방법이 있는지 확인하고 부족하면 다시 요청합니다.</dd>
          </div>
        </dl>
        <Tip label="주의" tone="warn">
          계획 중에도 조사를 위해 셸 명령을 실행하며, 그 명령이 파일을 바꿀 수 있습니다. 한 문장으로 설명할 수 있는 작은 수정에는 Plan Mode 없이 바로 요청하세요.
        </Tip>
        <Tip label="사이드바">
          v2.1.346부터 폭이 110칸 이상인 전체 화면 모드에서는 <code class="inline-code">/plan</code>이 계획을 사이드바에 열 수 있습니다. 이때는 현재 권한 모드가 유지되어 계획 중에도 파일이 수정될 수 있고, <kbd class="inline-code">Shift+Tab</kbd>도 Plan Mode를 건너뜁니다. 승인 전에 수정하지 못하게 하려면 세션을 <code class="inline-code">--permission-mode plan</code>으로 시작하세요.
        </Tip>
      </TopicPanel>
    </div>
  </PartLayout>
</template>
