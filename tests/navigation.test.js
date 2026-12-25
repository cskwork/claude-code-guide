import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { parts, resolveTopic, resumeTopic, neighbours, topicKey, totalTopics } from '../src/data/curriculum.js'
import { defaultInstaller } from '../src/data/install.js'
import { copyText } from '../src/composables/copyText.js'

describe('curriculum', () => {
  it('has four parts with four topics each and unique topic ids per part', () => {
    expect(parts).toHaveLength(4)
    expect(totalTopics).toBe(16)
    for (const p of parts) {
      expect(new Set(p.topics.map((t) => t.id)).size).toBe(p.topics.length)
    }
  })

  it('resolves a URL hash to a topic, falling back to the first topic', () => {
    const part2 = parts[1]
    expect(resolveTopic(part2, '#commit')).toBe('commit')
    expect(resolveTopic(part2, '')).toBe('mcp')
    expect(resolveTopic(part2, '#unknown')).toBe('mcp')
  })

  it('has a content panel in each part view for every curriculum topic', () => {
    // Part views show content with v-show="active === '<topic id>'"; a renamed id would leave an empty panel.
    for (const p of parts) {
      const view = readFileSync(new URL(`../src/views/Part${p.n}.vue`, import.meta.url), 'utf8')
      const panels = [...view.matchAll(/active === '([^']+)'/g)].map((m) => m[1])
      expect(new Set(panels)).toEqual(new Set(p.topics.map((t) => t.id)))
    }
  })

  it('starts with project rules, not with parallel sessions', () => {
    expect(parts[0].topics.map((t) => t.id)).toEqual(['conventions', 'planning', 'tdd', 'multiinstance'])
  })

  it('continues at the last topic, or at the next unfinished one when that is done', () => {
    const last = { part: 'part1', topic: 'conventions' }
    const at = (state) => resumeTopic(state)?.to ?? null
    expect(at({ done: [], last: null })).toBeNull()
    expect(at({ done: [], last })).toBe('/part1#conventions')
    expect(at({ done: ['part1/conventions', 'part1/planning'], last })).toBe('/part1#tdd')
    // Finish the part before moving on, also for progress saved when this topic came first.
    expect(at({ done: ['part1/multiinstance'], last: { part: 'part1', topic: 'multiinstance' } })).toBe('/part1#conventions')
    const part4 = parts[3].topics.map((t) => topicKey('part4', t.id))
    expect(at({ done: part4, last: { part: 'part4', topic: 'rag' } })).toBe('/part1#conventions')
    const all = parts.flatMap((p) => p.topics.map((t) => topicKey(p.id, t.id)))
    expect(at({ done: all, last })).toBe('/part1#conventions')
    expect(at({ done: [], last: { part: 'part9', topic: 'x' } })).toBeNull()
  })

  it('preselects the install command for the visitor system', () => {
    expect(defaultInstaller('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('windows')
    expect(defaultInstaller('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')).toBe('unix')
    expect(defaultInstaller()).toBe('unix')
  })

  it('links parts in order', () => {
    expect(neighbours('part1').prev).toBeNull()
    expect(neighbours('part1').next.id).toBe('part2')
    expect(neighbours('part4').next).toBeNull()
  })
})

describe('copyText', () => {
  it('uses the async clipboard when available', async () => {
    let written
    const ok = await copyText('hello', null, { clipboard: { writeText: async (t) => { written = t } } })
    expect(ok).toBe(true)
    expect(written).toBe('hello')
  })

  it('reports failure when clipboard rejects and no document fallback exists', async () => {
    const ok = await copyText('x', null, { clipboard: { writeText: async () => { throw new Error('denied') } } })
    expect(ok).toBe(false)
  })

  it('falls back to a hidden textarea and execCommand when the clipboard API is missing', async () => {
    const doc = fakeDocument(() => true)
    const ok = await copyText('npm test', doc, {})
    expect(ok).toBe(true)
    expect(doc.copied).toBe('npm test')
    expect(doc.body.children).toHaveLength(0)
  })

  it('cleans up and reports failure when execCommand throws', async () => {
    const doc = fakeDocument(() => { throw new Error('blocked') })
    const ok = await copyText('x', doc, { clipboard: { writeText: async () => { throw new Error('denied') } } })
    expect(ok).toBe(false)
    expect(doc.body.children).toHaveLength(0)
  })
})

// Minimal document stand-in: records what was selected when "copy" runs.
function fakeDocument(exec) {
  const doc = {
    copied: null,
    body: {
      children: [],
      appendChild(el) { this.children.push(el) },
      removeChild(el) { this.children.splice(this.children.indexOf(el), 1) }
    },
    createElement() {
      return { value: '', style: {}, setAttribute() {}, select() { doc.selected = this.value } }
    },
    execCommand(cmd) {
      const ok = exec()
      if (cmd === 'copy' && ok) doc.copied = doc.selected
      return ok
    }
  }
  return doc
}
