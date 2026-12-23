// Decide which dictionary entries the official pages no longer support. Pure: pages come in as text.

const RETIRED = /\b(Removed in|now a no-op|is deprecated|Deprecated)\b/

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// `pages` maps a docs page name to its Markdown. Entries whose page was not fetched are skipped,
// because the caller already reports that page.
export function findStaleEntries(entries, pages) {
  const stale = []
  for (const entry of entries) {
    const page = pages[entry.doc]
    if (page === undefined) continue
    const probe = entry.probe || entry.term
    // "/plan" must not be satisfied by "/plans", nor "-p" by "--print".
    const exact = new RegExp(`(?<![\\w-])${escapeRegExp(probe)}(?![\\w-])`)
    const lines = page.split('\n').filter((l) => exact.test(l))
    if (!lines.length) {
      stale.push({ entry, reason: '공식 문서에서 찾을 수 없습니다' })
      continue
    }
    const row = lines.find((l) => l.startsWith(`| \`${probe}`))
    if (row && RETIRED.test(row.split('|')[2] || '')) stale.push({ entry, reason: '공식 문서에 제거되었거나 지원이 중단된다고 적혀 있습니다' })
  }
  return stale
}
