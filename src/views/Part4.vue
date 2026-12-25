<script setup>
import PartLayout from '../components/PartLayout.vue'
import TopicPanel from '../components/TopicPanel.vue'
import CourseFinish from '../components/CourseFinish.vue'
import Tip from '../components/Tip.vue'

const skillIdeas = [
  { name: '/api-review', detail: '인증, 쿼리, 오류 처리를 팀 기준으로 리뷰합니다.' },
  { name: '/gen-test', detail: '지정한 파일의 단위 테스트와 통합 테스트를 만듭니다.' },
  { name: '/api-docs', detail: '라우트를 읽고 OpenAPI 문서를 갱신합니다.' }
]

const hookEvents = [
  { name: 'Stop', when: 'Claude가 응답을 마칠 때', use: '테스트가 실패하면 작업을 이어서 하게 합니다.' },
  { name: 'PreToolUse', when: '도구를 실행하기 직전', use: '위험한 명령이나 보호할 파일의 수정을 막습니다.' },
  { name: 'PostToolUse', when: '도구 실행이 성공한 뒤', use: '수정한 파일을 포맷팅합니다.' },
  { name: 'UserPromptSubmit', when: '프롬프트를 처리하기 전', use: '비밀 정보가 있는지 검사하거나 맥락을 추가합니다.' }
]
</script>

<template>
  <PartLayout part-id="part4">
    <template #default="{ active }">
      <div v-show="active === 'rag'">
        <TopicPanel topic="part4/rag" title="코드 검색과 RAG" sub="기본 검색으로 시작하고, 부족할 때만 색인을 추가합니다.">
          <h3 class="section-title">세 가지 검색 방식</h3>
          <dl class="spec">
            <div>
              <dt>기본 검색</dt>
              <dd>Claude가 파일 이름과 내용을 직접 검색하며 관련 코드를 따라갑니다. 설정이 필요 없고 항상 현재 코드를 읽습니다.</dd>
            </div>
            <div>
              <dt>코드 인텔리전스 플러그인</dt>
              <dd>언어 서버로 정의와 참조를 정확히 찾습니다. TypeScript, Java, Go, Python처럼 언어 서버가 있는 프로젝트에 어울립니다. 해당 언어 서버를 먼저 설치해야 합니다.</dd>
            </div>
            <div>
              <dt>RAG (벡터 검색)</dt>
              <dd>의미가 비슷한 코드를 색인에서 찾습니다. 용어가 제각각인 큰 저장소에 도움이 되지만 외부 서비스와 색인 관리가 필요합니다.</dd>
            </div>
          </dl>
          <p class="prose-ko mt-6">
            claude-context는 OpenAI와 Zilliz Cloud 키가 필요한 외부 오픈소스입니다. 저장소의 README에는
            검색 품질이 같을 때 토큰을 약 40% 줄였다고 적혀 있습니다. 이 수치는 개발사가 측정한 값이므로
            직접 비교한 뒤에 도입하세요.
          </p>
          <Tip label="주의" tone="warn">
            벡터 검색을 연결하면 소스 코드 일부가 외부 임베딩 서비스와 데이터베이스로도 전송됩니다. 회사의 보안 정책을 먼저 확인하세요. Claude Code가 기본으로 보내는 데이터는 <router-link to="/adopt#data" class="font-semibold text-ink underline underline-offset-4">팀 도입 검토</router-link>에 정리했습니다.
          </Tip>
        </TopicPanel>
      </div>

      <div v-show="active === 'slash'">
        <TopicPanel topic="part4/slash" title="스킬과 Slash Command" sub="반복해서 쓰는 프롬프트를 팀 명령어로 만듭니다.">
          <h3 class="section-title">커스텀 명령은 이제 스킬입니다</h3>
          <p class="prose-ko">
            <code class="inline-code">.claude/skills/&lt;이름&gt;/SKILL.md</code>를 만들면 세션에서
            <code class="inline-code">/이름</code>으로 실행할 수 있습니다. 예전 방식인
            <code class="inline-code">.claude/commands/</code> 파일도 계속 동작합니다.
          </p>
          <dl class="spec mt-8">
            <div>
              <dt>인자</dt>
              <dd>명령 뒤에 적은 내용은 <code class="inline-code">$ARGUMENTS</code> 자리에 들어갑니다.</dd>
            </div>
            <div>
              <dt>직접 실행만 허용</dt>
              <dd><code class="inline-code">disable-model-invocation: true</code>를 적으면 Claude가 스스로 실행하지 않습니다. 배포처럼 시점이 중요한 작업에 사용하세요.</dd>
            </div>
          </dl>
          <h3 class="section-title">만들어 볼 만한 스킬</h3>
          <ul class="space-y-3 text-base text-ink-soft">
            <li v-for="s in skillIdeas" :key="s.name" class="flex flex-col gap-1.5 sm:flex-row sm:gap-4">
              <code class="shrink-0 font-semibold text-ink sm:w-28">{{ s.name }}</code>
              <span>{{ s.detail }}</span>
            </li>
          </ul>
          <Tip label="기본 제공">
            코드 리뷰와 보안 점검은 이미 <code class="inline-code">/code-review</code>와 <code class="inline-code">/security-review</code>가 있습니다. 팀 기준이 따로 있을 때 스킬을 만드세요.
          </Tip>
        </TopicPanel>
      </div>

      <div v-show="active === 'hooks'">
        <TopicPanel topic="part4/hooks" title="Quality Hooks" sub="잊으면 안 되는 검사를 정해진 시점에 항상 실행합니다.">
          <h3 class="section-title">자주 쓰는 이벤트</h3>
          <dl class="spec">
            <div v-for="h in hookEvents" :key="h.name">
              <dt><code class="text-mod">{{ h.name }}</code></dt>
              <dd>{{ h.when }}에 실행됩니다. {{ h.use }}</dd>
            </div>
          </dl>
          <h3 class="section-title">동작 방식</h3>
          <ul class="bullets space-y-2.5 text-base text-ink-soft">
            <li><code class="inline-code">settings.json</code>의 <code class="inline-code">hooks</code>에 등록해야 실행됩니다. 스크립트를 폴더에 넣기만 해서는 동작하지 않습니다.</li>
            <li>도구 이름과 파일 경로는 표준 입력으로 JSON 형태로 전달됩니다. 예제는 <code class="inline-code">jq</code>로 읽습니다.</li>
            <li>PreToolUse 훅이 종료 코드 <strong class="font-semibold text-ink">2</strong>로 끝나야 실행이 차단됩니다. 종료 코드 1은 오류로 기록될 뿐 실행을 막지 않습니다.</li>
          </ul>
          <Tip label="저장할 때 검사">
            이 주제의 예제는 Claude가 파일을 수정하거나 작업을 끝낼 때 실행됩니다. 사람이 에디터에서 저장할 때는 실행되지 않으므로, 그때 검사하려면 에디터의 저장 시 실행 기능을 사용하세요.
          </Tip>
          <Tip label="git 훅과 구분">
            커밋 전에 검사하는 <code class="inline-code">pre-commit</code>은 Claude Code 이벤트가 아니라 git의 기능입니다. 사람이 하는 커밋까지 막으려면 git 훅과 CI를 함께 사용하세요.
          </Tip>
        </TopicPanel>
      </div>

      <div v-show="active === 'template'">
        <TopicPanel topic="part4/template" title="프로젝트 템플릿" sub="검증한 스킬과 훅을 플러그인으로 묶어 여러 저장소에서 사용합니다.">
          <h3 class="section-title">저장소 하나에서 시작하세요</h3>
          <p class="prose-ko">
            한 저장소에서 쓰는 설정은 <code class="inline-code">.claude/</code> 폴더를 커밋하는 것으로 충분합니다.
            두 번째 저장소에 같은 파일을 복사하게 되면 그때 플러그인으로 옮기세요.
          </p>
          <dl class="spec mt-8">
            <div>
              <dt><code>skills/</code></dt>
              <dd>스킬 폴더를 그대로 옮깁니다. 플러그인 스킬은 <code class="inline-code">/team-backend:api-review</code>처럼 플러그인 이름이 앞에 붙습니다.</dd>
            </div>
            <div>
              <dt><code>agents/</code>, <code>hooks/hooks.json</code></dt>
              <dd>서브에이전트와 훅을 담습니다. <code class="inline-code">.claude-plugin/</code> 안에는 <code class="inline-code">plugin.json</code>만 둡니다.</dd>
            </div>
            <div>
              <dt>CLAUDE.md</dt>
              <dd>프로젝트마다 다른 내용이므로 플러그인이 아니라 각 저장소에 둡니다.</dd>
            </div>
          </dl>
          <p class="mt-8">
            <router-link to="/starter" class="key min-h-[48px] px-5 text-base">
              내 저장소용 설정 만들기
              <svg aria-hidden="true" viewBox="0 0 16 16" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
            </router-link>
          </p>
        </TopicPanel>
      </div>
    </template>

    <template #after><CourseFinish /></template>
  </PartLayout>
</template>
