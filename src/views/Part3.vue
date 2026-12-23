<script setup>
import PartLayout from '../components/PartLayout.vue'
import TopicPanel from '../components/TopicPanel.vue'
import Tip from '../components/Tip.vue'

const effortLevels = [
  { level: 'low', use: '결과를 바로 확인하는 작은 수정, 이름 변경, 초안' },
  { level: 'medium', use: '범위가 분명한 일상적인 개발' },
  { level: 'high', use: '기존 코드의 버그 수정처럼 놓치기 쉬운 경우가 있는 작업' },
  { level: 'xhigh', use: '토큰을 더 써서 깊게 추론해야 하는 작업' },
  { level: 'max', use: '보안 취약점 탐색처럼 오래 맡겨 둘 어려운 문제' }
]
</script>

<template>
  <PartLayout part-id="part3" v-slot="{ active }">
    <div v-show="active === 'thinking'">
      <TopicPanel topic="part3/thinking" title="사고 수준 조절 (Effort)" sub="문제가 어려울수록 추론에 더 많은 토큰을 쓰게 합니다.">
        <h3 class="section-title">수준을 고르는 기준</h3>
        <table class="w-full border-collapse text-left">
          <caption class="sr-only">effort 수준별로 어울리는 작업</caption>
          <thead>
            <tr class="border-b border-case-line text-sm text-ink-mute">
              <th scope="col" class="w-28 py-2 pr-4 font-medium">수준</th>
              <th scope="col" class="py-2 font-medium">어울리는 작업</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="e in effortLevels" :key="e.level" class="border-b border-case-line/70">
              <th scope="row" class="py-3.5 pr-4 align-top">
                <code class="key legend px-2.5 py-1.5 !text-sm !normal-case !tracking-normal [--travel:2px]">{{ e.level }}</code>
              </th>
              <td class="py-3.5 text-base leading-relaxed text-ink-soft">{{ e.use }}</td>
            </tr>
          </tbody>
        </table>
        <p class="prose-ko mt-6">
          지원하는 수준과 기본값은 모델마다 다릅니다. 기본값으로 시작하고, 결과가 부족할 때만 한 단계 올리세요.
          높은 수준은 느리고 토큰을 더 사용합니다.
        </p>
        <Tip label="바뀐 점">
          예전 글에 나오는 “think hard”, “think harder”는 이제 일반 문장으로 처리됩니다. 요청 하나에만 더 깊은 추론이 필요하면 <code class="inline-code">ultrathink</code>를 프롬프트에 넣으세요.
        </Tip>
      </TopicPanel>
    </div>

    <div v-show="active === 'subagent'">
      <TopicPanel topic="part3/subagent" title="Subagent 병렬 처리" sub="조사와 검토를 별도 컨텍스트에 맡기고 결과만 받습니다.">
        <h3 class="section-title">Multi-instance와 다른 점</h3>
        <dl class="spec">
          <div>
            <dt>Multi-instance (Part 1)</dt>
            <dd>사용자가 여러 터미널을 관리합니다. 서로 다른 기능을 각각의 브랜치에서 오래 개발할 때 어울립니다.</dd>
          </div>
          <div>
            <dt>Subagent</dt>
            <dd>한 세션 안에서 Claude가 작업을 나누고 결과를 모읍니다. 파일을 많이 읽는 조사나 독립적인 검토에 어울립니다.</dd>
          </div>
        </dl>
        <h3 class="section-title">대화가 가벼워집니다</h3>
        <p class="prose-ko">
          서브에이전트가 읽은 파일은 원래 대화의 컨텍스트에 쌓이지 않습니다. 대신 각 서브에이전트도
          토큰을 사용하므로 사용량은 늘어납니다. 동시에 실행할 수 있는 수에는 상한이 있고, 기본값은
          64개(메모리가 4GB 이하이면 32개)입니다.
        </p>
        <Tip label="주의" tone="warn">
          같은 파일을 수정하는 작업을 나눠 맡기면 충돌합니다. 조사와 검토는 병렬로, 수정은 파일이 겹치지 않을 때만 병렬로 맡기세요.
        </Tip>
      </TopicPanel>
    </div>

    <div v-show="active === 'log'">
      <TopicPanel topic="part3/log" title="로그 분석" sub="로그를 파이프로 넘기고 한 번에 분석 결과를 받습니다.">
        <h3 class="section-title">끝이 있는 로그를 전달하세요</h3>
        <p class="prose-ko">
          <code class="inline-code">claude -p</code>는 입력이 끝나야 답을 시작합니다.
          <code class="inline-code">tail -f</code>처럼 계속 이어지는 출력을 연결하면 결과가 나오지 않으므로
          줄 수나 시간으로 범위를 정하세요.
        </p>
        <dl class="spec mt-8">
          <div>
            <dt>크기 제한</dt>
            <dd>파이프로 전달하는 입력은 10MB까지입니다. 더 크면 파일로 저장하고 경로를 알려주세요.</dd>
          </div>
          <div>
            <dt>먼저 거르기</dt>
            <dd>시간대, 요청 ID, 로그 레벨로 걸러서 보내면 토큰을 아끼고 답도 정확해집니다.</dd>
          </div>
          <div>
            <dt>검증하기</dt>
            <dd>근거가 된 로그 줄을 인용하게 하고, 원인을 확정하기 전에 직접 대조하세요.</dd>
          </div>
        </dl>
        <Tip label="주의" tone="warn">
          로그에 있는 토큰, 이메일, 전화번호도 함께 전송됩니다. 운영 로그는 민감한 값을 가린 뒤에 전달하세요.
        </Tip>
      </TopicPanel>
    </div>

    <div v-show="active === 'headless'">
      <TopicPanel topic="part3/headless" title="Headless Mode 자동화" sub="대화 화면 없이 실행해서 스크립트와 CI에 연결합니다.">
        <h3 class="section-title">승인할 사람이 없다는 점이 다릅니다</h3>
        <p class="prose-ko">
          <code class="inline-code">claude -p "프롬프트"</code>는 결과를 출력하고 종료합니다.
          확인 창에 답할 사람이 없으므로 필요한 권한만 미리 열고 실행 범위를 제한하세요.
        </p>
        <dl class="spec mt-8">
          <div>
            <dt>권한</dt>
            <dd><code class="inline-code">--allowedTools</code>에 실행해도 되는 명령만 적습니다.</dd>
          </div>
          <div>
            <dt>한도</dt>
            <dd><code class="inline-code">--max-turns</code>와 <code class="inline-code">--max-budget-usd</code>로 반복 횟수와 비용을 제한합니다.</dd>
          </div>
          <div>
            <dt>결과</dt>
            <dd><code class="inline-code">--output-format json</code>을 쓰면 결과와 비용을 프로그램에서 읽을 수 있습니다. 실패 여부는 <code class="inline-code">is_error</code>로 확인합니다.</dd>
          </div>
          <div>
            <dt>인증</dt>
            <dd>CI에서는 API 키나 <code class="inline-code">claude setup-token</code>으로 만든 토큰을 시크릿에 저장합니다. <code class="inline-code">/install-github-app</code>이 설정을 안내합니다.</dd>
          </div>
        </dl>
        <Tip label="주의" tone="warn">
          자동으로 수정한 결과를 곧바로 커밋하지 마세요. 변경 내용을 PR로 만들고 테스트와 사람의 검토를 거치게 하세요.
        </Tip>
      </TopicPanel>
    </div>
  </PartLayout>
</template>
