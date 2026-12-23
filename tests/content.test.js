import { describe, it, expect } from 'vitest'
import { parts, findTopic, topicKey } from '../src/data/curriculum.js'
import { TOPIC_EXAMPLES } from '../src/data/examples.js'
import { KINDS, REFERENCE } from '../src/data/reference.js'
import { pageTitle } from '../src/router/titles.js'

const all = Object.entries(TOPIC_EXAMPLES).flatMap(([topic, t]) => t.examples.map((e) => ({ topic, ...e })))
const known = (kind) => new Set(REFERENCE.filter((e) => e.kind === kind).flatMap((e) => [e.term, e.alias].filter(Boolean)))

describe('examples', () => {
  it('exist for every curriculum topic, each with an official source', () => {
    const topics = parts.flatMap((p) => p.topics.map((t) => topicKey(p.id, t.id)))
    expect(Object.keys(TOPIC_EXAMPLES).sort()).toEqual(topics.sort())
    for (const t of Object.values(TOPIC_EXAMPLES)) {
      expect(t.examples.length).toBeGreaterThan(0)
      expect(t.docs.some((d) => d.page)).toBe(true)
    }
  })

  it('name the file they belong to, and use only known kinds', () => {
    for (const e of all) {
      expect(['shell', 'prompt', 'file']).toContain(e.kind)
      expect(Boolean(e.file), e.label).toBe(e.kind === 'file')
    }
  })

  it('keep comment lines out of terminal examples, because zsh runs them as commands', () => {
    for (const e of all.filter((x) => x.kind === 'shell')) expect(e.code, e.label).not.toMatch(/^\s*#/m)
  })

  it('use only claude flags listed in the dictionary', () => {
    const flags = known('flag')
    // Options of `claude mcp add` are documented on the MCP page, not in the CLI flag table.
    const mcpAdd = new Set(['--transport', '--header', '--scope', '--env'])
    for (const e of all.filter((x) => x.kind === 'shell')) {
      const own = e.code.replace(/"[^"]*"/g, '""').split(/\s-- /)[0].replaceAll('\\\n', ' ')
      for (const command of own.split(/\n|\|/).filter((c) => c.trim().startsWith('claude'))) {
        for (const flag of command.match(/(?<=\s)--[a-z][\w-]*/gi) || []) {
          const ok = flags.has(flag) || (command.includes('claude mcp add') && mcpAdd.has(flag))
          expect(ok, `${e.label}: ${flag}`).toBe(true)
        }
      }
    }
  })

  it('use only slash commands that are built in or defined by an example in the same topic', () => {
    const builtIn = known('slash')
    for (const e of all.filter((x) => x.kind === 'prompt' && x.code.startsWith('/'))) {
      const name = e.code.split(/\s/)[0]
      const own = all.some((x) => x.topic === e.topic && x.file === `.claude/skills${name}/SKILL.md`)
      expect(builtIn.has(name) || own, name).toBe(true)
    }
  })

  it('contain valid JSON with known hook events', () => {
    const events = known('hook')
    for (const e of all.filter((x) => x.file?.endsWith('.json'))) {
      const data = JSON.parse(e.code)
      for (const event of Object.keys(data.hooks || {})) expect(events.has(event), event).toBe(true)
    }
  })
})

describe('command dictionary', () => {
  it('has unique entries of a known kind, linked to topics that exist', () => {
    const ids = REFERENCE.map((e) => `${e.kind}:${e.term}`)
    expect(new Set(ids).size).toBe(ids.length)
    for (const e of REFERENCE) {
      expect(KINDS.some((k) => k.id === e.kind), e.term).toBe(true)
      expect(e.desc && e.doc, e.term).toBeTruthy()
      if (e.topic) expect(findTopic(e.topic), e.term).not.toBeNull()
    }
  })
})

describe('page titles', () => {
  it('name the topic on screen and fall back for unknown hashes', () => {
    const meta = { part: parts[1] }
    expect(pageTitle({ meta, hash: '#commit' })).toBe('자동 커밋 & PR · Part 2 · Claude Code 마스터')
    expect(pageTitle({ meta, hash: '#nope' })).toContain('MCP 통합')
    expect(pageTitle({ meta: { title: '명령어 사전' }, hash: '' })).toBe('명령어 사전 · Claude Code 마스터')
  })
})
