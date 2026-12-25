// Compares this guide with the live official documentation.
// Fails when a command, flag, hook event or file named in the dictionary is no longer on its
// official page, or when a page the guide links to has moved.
// Run by hand (`npm run check:docs`), not in CI: it needs the network and the docs change daily.

import { REFERENCE } from '../src/data/reference.js'
import { TOPIC_EXAMPLES } from '../src/data/examples.js'
import { BENEFITS, RISKS } from '../src/data/adopt.js'
import { DOCS_CHECKED_ON, docsMarkdownUrl } from '../src/data/officialDocs.js'
import { findStaleEntries } from '../src/domain/docsCheck.js'

async function fetchPage(page) {
  const url = docsMarkdownUrl(page)
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) })
  const text = await res.text()
  // A missing page can answer 200 with an HTML shell; the Markdown source never starts with a tag.
  if (!res.ok || text.trimStart().startsWith('<')) throw new Error(`${res.status} ${url}`)
  return text
}

const linked = Object.values(TOPIC_EXAMPLES).flatMap((t) => t.docs.map((d) => d.page).filter(Boolean))
const pages = [...new Set([...REFERENCE.map((e) => e.doc), ...linked, ...[...BENEFITS, ...RISKS].flatMap((x) => x.docs), 'setup', 'quickstart', 'permissions'])]

const settled = await Promise.allSettled(pages.map(fetchPage))
const text = {}
const failures = []
settled.forEach((r, i) => {
  if (r.status === 'fulfilled') text[pages[i]] = r.value
  else failures.push(`문서를 읽지 못했습니다: ${pages[i]} (${r.reason.message})`)
})

for (const { entry, reason } of findStaleEntries(REFERENCE, text)) {
  failures.push(`${entry.term} (${entry.doc}): ${reason}`)
}

if (failures.length) {
  console.error(failures.join('\n'))
  process.exit(1)
}
console.log(`공식 문서 ${pages.length}쪽에서 항목 ${REFERENCE.length}개를 확인했습니다. 화면에 표시하는 확인 날짜: ${DOCS_CHECKED_ON}`)
