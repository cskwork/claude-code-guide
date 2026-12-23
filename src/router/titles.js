import { SITE_NAME, resolveTopic } from '../data/curriculum.js'

// A part page is titled by the topic on screen, so tabs, bookmarks and shared links tell topics apart.
export function pageTitle({ meta, hash }) {
  if (meta.part) {
    const id = resolveTopic(meta.part, hash)
    const topic = meta.part.topics.find((t) => t.id === id)
    return `${topic.title} · Part ${meta.part.n} · ${SITE_NAME}`
  }
  return meta.title ? `${meta.title} · ${SITE_NAME}` : `${SITE_NAME} · 백엔드 개발자를 위한 Claude Code 가이드`
}
