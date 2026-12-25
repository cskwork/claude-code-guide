// Everything the site search finds besides dictionary entries: lessons and the adoption page.
import { parts, tools } from './curriculum.js'
import { BENEFITS, RISKS } from './adopt.js'

const adopt = tools.find((t) => t.id === 'adopt')

export const GUIDES = [
  { to: adopt.path, where: '도입 안내', title: adopt.title, desc: '장점 세 가지와 위험 세 가지, 위험을 줄이는 방법을 한 페이지에 정리했습니다.', keywords: '도입 장점 단점 효과 위험 리스크 비용 보안 팀장 검토' },
  ...RISKS.map((r) => ({ to: `${adopt.path}#${r.id}`, where: '도입 위험', title: r.title, desc: r.reduce, keywords: `도입 위험 리스크 ${r.keywords} ${r.body}` })),
  ...BENEFITS.map((b) => ({ to: `${adopt.path}#${b.id}`, where: '도입 장점', title: b.title, desc: b.body, keywords: `도입 장점 효과 ${b.keywords}` })),
  ...parts.flatMap((p) => p.topics.map((t) => ({ to: `${p.path}#${t.id}`, where: `Part ${p.n}`, title: t.title, desc: t.summary, keywords: `${p.title} ${t.keywords}` })))
]
