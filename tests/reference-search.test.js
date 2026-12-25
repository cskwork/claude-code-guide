import { describe, it, expect } from 'vitest'
import { KINDS, REFERENCE } from '../src/data/reference.js'
import { countByKind, parseSearchQuery, searchReference, looksLikeCommand, searchGuides } from '../src/domain/referenceSearch.js'
import { GUIDES } from '../src/data/guides.js'
import { findStaleEntries } from '../src/domain/docsCheck.js'

const terms = (query, kind) => searchReference(REFERENCE, { query, kind }).map((e) => e.term)

describe('searchReference', () => {
  it('returns everything for an empty or blank query', () => {
    expect(terms('')).toHaveLength(REFERENCE.length)
    expect(terms('   ')).toHaveLength(REFERENCE.length)
  })

  it('puts the exact command first, with or without its prefix', () => {
    expect(terms('/plan')[0]).toBe('/plan')
    expect(terms('worktree')[0]).toBe('--worktree')
    expect(terms('-w')[0]).toBe('--worktree')
    expect(terms('POSTTOOLUSE')[0]).toBe('PostToolUse')
  })

  it('finds commands by the job, in composed or decomposed Hangul', () => {
    expect(terms('되돌리기')).toContain('/rewind')
    expect(terms('되돌리기'.normalize('NFD'))).toEqual(terms('되돌리기'))
  })

  it('requires every word and respects the kind filter', () => {
    expect(terms('권한 모드', 'key')).toEqual(['Shift+Tab'])
    expect(terms('권한 존재하지않는말')).toEqual([])
  })

  it('treats regex characters as plain text', () => {
    for (const q of ['(', '[', '*', '\\', '$', '.*', '-', '😀']) expect(() => terms(q)).not.toThrow()
    expect(terms('.*')).toEqual([])
  })

  it('counts hits per kind', () => {
    const counts = countByKind(REFERENCE, '')
    expect(Object.keys(counts).sort()).toEqual(KINDS.map((k) => k.id).sort())
    expect(countByKind(REFERENCE, '존재하지않는말')).toEqual({})
  })
})

describe('parseSearchQuery', () => {
  it('reads shared links and ignores malformed values', () => {
    expect(parseSearchQuery({ q: '권한', kind: 'slash' }, KINDS)).toEqual({ query: '권한', kind: 'slash' })
    expect(parseSearchQuery({ q: ['a', 'b'], kind: 'nope' }, KINDS)).toEqual({ query: 'a', kind: null })
    expect(parseSearchQuery({ q: null }, KINDS)).toEqual({ query: '', kind: null })
    expect(parseSearchQuery({ q: 'x'.repeat(500) }, KINDS).query).toHaveLength(80)
  })
})

describe('findStaleEntries', () => {
  const entry = (term) => ({ term, doc: 'commands' })

  it('flags missing and retired commands, and does not accept longer names', () => {
    const page = '| `/plan` | Plan first |\n| `/vim` | Removed in v2.1.92. Use /config |\n| `/statusline` | Status line |'
    const stale = findStaleEntries([entry('/plan'), entry('/vim'), entry('/status')], { commands: page })
    expect(stale.map((s) => s.entry.term)).toEqual(['/vim', '/status'])
  })

  it('skips entries whose page could not be read', () => {
    expect(findStaleEntries([entry('/plan')], {})).toEqual([])
  })
})

describe('searchGuides', () => {
  const found = (q) => searchGuides(GUIDES, q).map((g) => g.to)

  it('answers what a team lead types, not only command names', () => {
    for (const q of ['도입', '위험', '장점']) expect(found(q), q).toContain('/adopt')
    expect(found('비용')).toContain('/adopt#cost')
    expect(found('보안')).toEqual(expect.arrayContaining(['/adopt#data', '/part4#rag']))
    expect(found('저장할 때 검사')).toContain('/part4#hooks')
    expect(found('훅 테스트')).toContain('/part4#hooks')
  })

  it('finds nothing for an empty or unknown query', () => {
    expect(found('  ')).toEqual([])
    expect(found('zzzz')).toEqual([])
  })

  it('tells commands from plain words', () => {
    for (const q of ['/plan', '--model', '.mcp.json', 'claude mcp']) expect(looksLikeCommand(q), q).toBe(true)
    for (const q of ['보안', 'worktree', '']) expect(looksLikeCommand(q), q).toBe(false)
  })
})
