// Search rules for the command dictionary. Pure functions: no Vue, no DOM.

// macOS can hand over decomposed Hangul (NFD); compose it so "권한" matches "권한".
export function normalize(text) {
  return String(text ?? '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim()
}

// Lower is better; null means no match. Every word of the query must appear somewhere.
function rank(entry, query, words) {
  const names = [entry.term, entry.alias].filter(Boolean).map(normalize)
  const body = [...names, normalize(entry.desc), normalize(entry.keywords), normalize(entry.example)].join(' ')
  if (!words.every((w) => body.includes(w))) return null
  const bare = (s) => s.replace(/^[-/.]+/, '')
  if (names.some((n) => n === query || bare(n) === bare(query))) return 0
  if (names.some((n) => n.startsWith(query) || bare(n).startsWith(query))) return 1
  if (names.some((n) => n.includes(query))) return 2
  if (words.every((w) => normalize(entry.keywords).includes(w))) return 3
  return 4
}

export function searchReference(entries, { query = '', kind = null } = {}) {
  const q = normalize(query)
  const pool = kind ? entries.filter((e) => e.kind === kind) : entries
  if (!q) return pool
  const words = q.split(' ')
  return pool
    .map((entry, order) => ({ entry, order, score: rank(entry, q, words) }))
    .filter((r) => r.score !== null)
    .sort((a, b) => a.score - b.score || a.order - b.order)
    .map((r) => r.entry)
}

// How many hits each kind has for a query, so filters can show counts before they are pressed.
export function countByKind(entries, query) {
  const counts = {}
  for (const e of searchReference(entries, { query })) counts[e.kind] = (counts[e.kind] || 0) + 1
  return counts
}

// Read the shareable search state from a route query; anything malformed falls back to "show all".
export function parseSearchQuery(query, kinds) {
  const first = (v) => (Array.isArray(v) ? v[0] : v)
  const kind = first(query.kind)
  return {
    query: String(first(query.q) ?? '').slice(0, 80),
    kind: kinds.some((k) => k.id === kind) ? kind : null
  }
}

// Lessons and adoption notes for a query: every word must appear, title matches first.
export function searchGuides(guides, query) {
  const q = normalize(query)
  if (!q) return []
  const words = q.split(' ')
  const has = (text) => words.every((w) => normalize(text).includes(w))
  return guides
    .filter((g) => has(`${g.title} ${g.desc} ${g.keywords}`))
    .map((g, order) => ({ g, order, score: has(g.title) ? 0 : 1 }))
    .sort((a, b) => a.score - b.score || a.order - b.order)
    .map((r) => r.g)
}

// "/plan" or "--model" asks for a command, so the dictionary goes first; a plain word may mean a lesson.
export const looksLikeCommand = (query) => /^([-/.]|claude\s)/.test(normalize(query))
