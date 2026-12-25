import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, it, expect } from 'vitest'
import { DEFAULT_CHOICES, NAME_LIMIT, STACKS, buildStarterKit, changedLines, hookExamples, parseChoices, parseOn, toInstallScript } from '../src/domain/starterKit.js'
import { PILOT_OPTIONS, RISKS } from '../src/data/adopt.js'
import { REFERENCE } from '../src/data/reference.js'
import { STARTER_KEY, loadChoices } from '../src/composables/useStarterChoices.js'

const everything = (stack, name = '주문 API') => ({ stack, name, protect: true, approve: true, format: true, verify: true, review: true })
const content = (files, path) => files.find((f) => f.path === path)?.content
const tempDirs = []
const tempDir = () => {
  tempDirs.push(mkdtempSync(join(tmpdir(), 'ccg-')))
  return tempDirs.at(-1)
}
afterAll(() => tempDirs.forEach((dir) => rmSync(dir, { recursive: true, force: true })))

describe('parseChoices', () => {
  it('completes missing, malformed or outdated data', () => {
    for (const bad of [null, undefined, 42, 'x', [], {}]) expect(parseChoices(bad)).toEqual(DEFAULT_CHOICES)
    expect(parseChoices({ stack: 'cobol', format: 'yes', extra: 1 })).toEqual(DEFAULT_CHOICES)
  })

  it('keeps the project name on one line and within the limit', () => {
    expect(parseChoices({ name: 'a\nb' }).name).toBe('a b')
    expect(parseChoices({ name: 'x'.repeat(500) }).name).toHaveLength(NAME_LIMIT)
  })

  it('survives corrupt or blocked storage', () => {
    expect(loadChoices(null)).toEqual(DEFAULT_CHOICES)
    expect(loadChoices({ getItem: () => '{broken' })).toEqual(DEFAULT_CHOICES)
    expect(loadChoices({ getItem: () => { throw new Error('blocked') } })).toEqual(DEFAULT_CHOICES)
    const saved = JSON.stringify({ stack: 'go', name: '결제' })
    expect(loadChoices({ getItem: (k) => (k === STARTER_KEY ? saved : null) })).toMatchObject({ stack: 'go', name: '결제' })
  })
})

describe('preview of a changed option', () => {
  const settings = (choices) => content(buildStarterKit({ ...DEFAULT_CHOICES, ...choices }), '.claude/settings.json')
  const marked = (before, after) => {
    const r = changedLines(before, after)
    return r && after.split('\n').slice(r.from, r.to + 1).join('\n')
  }

  it('marks only the lines the option added', () => {
    const hooks = marked(settings({ format: true }), settings({ format: true, verify: true }))
    expect(hooks).toContain('"Stop"')
    expect(hooks).not.toContain('PostToolUse')
    expect(marked(settings({}), settings({}))).toBeNull()
  })

  it('keeps the open file across reloads and drops an unknown one', () => {
    expect(parseChoices({ file: '.claude/settings.json' }).file).toBe('.claude/settings.json')
    expect(parseChoices({ file: '/etc/passwd' }).file).toBe('CLAUDE.md')
  })

  it('reads options from a link and ignores unknown names', () => {
    expect(parseOn('verify,format,rm')).toEqual(['format', 'verify'])
    expect(parseOn(undefined)).toEqual([])
    expect(parseOn(['verify', 'x'])).toEqual(['verify'])
  })
})

describe('hooks lesson', () => {
  it.each(STACKS.map((s) => [s.id, s.test]))('runs the tests of %s and shows every script it registers', (id, test) => {
    const examples = hookExamples(id)
    const code = (file) => examples.find((e) => e.file === file)?.code
    const registered = code('.claude/settings.json')
    expect(Object.keys(JSON.parse(registered).hooks).sort()).toEqual(['PostToolUse', 'PreToolUse', 'Stop'])
    for (const [path] of registered.matchAll(/\.claude\/hooks\/[\w-]+\.sh/g)) expect(code(path), path).toBeTruthy()
    expect(code('.claude/hooks/verify.sh')).toContain(test)
  })
})

describe('buildStarterKit', () => {
  it.each(STACKS.map((s) => s.id))('writes valid settings with known hook events for %s', (stack) => {
    const files = buildStarterKit(everything(stack))
    const settings = JSON.parse(content(files, '.claude/settings.json'))
    const events = REFERENCE.filter((e) => e.kind === 'hook').map((e) => e.term)
    for (const event of Object.keys(settings.hooks)) expect(events).toContain(event)
    expect(settings.permissions.deny).toContain('Read(.env)')
    expect(content(files, 'CLAUDE.md')).toMatch(/^# 주문 API\n/)
    expect(content(files, 'CLAUDE.md').split('\n').length).toBeLessThan(200)
  })

  it('leaves out what was not chosen', () => {
    const files = buildStarterKit({ stack: 'go', name: '', protect: false, approve: false, format: false, verify: false, review: false })
    expect(files.map((f) => f.path)).toEqual(['CLAUDE.md', '.claude/settings.json'])
    const settings = JSON.parse(content(files, '.claude/settings.json'))
    expect(settings).not.toHaveProperty('hooks')
    expect(settings.permissions).not.toHaveProperty('deny')
    expect(settings.permissions).not.toHaveProperty('defaultMode')
    expect(content(files, 'CLAUDE.md')).toMatch(/^# 프로젝트 이름\n/)
  })
})

describe('settings linked from the adoption page', () => {
  it.each(STACKS.map((s) => s.id))('contain what the page recommends, for %s', (stack) => {
    const on = Object.fromEntries(parseOn(PILOT_OPTIONS).map((id) => [id, true]))
    const files = buildStarterKit({ stack, ...on })
    const { permissions, hooks } = JSON.parse(content(files, '.claude/settings.json'))
    const [, mode] = RISKS.find((r) => r.id === 'mistakes').reduce.match(/permissions\.defaultMode를 (\w+)로/)
    expect(permissions.defaultMode).toBe(mode)
    expect(mode).toBe('default')
    expect(permissions.deny).toContain('Read(.env)')
    expect(hooks.Stop).toHaveLength(1)
    expect(toInstallScript(files)).toContain('"defaultMode": "default"')
  })
})

describe('install script', () => {
  const run = (cwd, files) => execFileSync('bash', [], { cwd, input: toInstallScript(files), encoding: 'utf8' })

  it('writes the exact files, including shell characters in the project name', () => {
    const files = buildStarterKit(everything('node', `it's $HOME \`id\` "x" CLAUDE_GUIDE_EOF`))
    const dir = tempDir()
    run(dir, files)
    for (const f of files) expect(readFileSync(join(dir, f.path), 'utf8')).toBe(f.content)
  })

  it('never overwrites an existing file', () => {
    const dir = tempDir()
    writeFileSync(join(dir, 'CLAUDE.md'), 'mine')
    const out = run(dir, buildStarterKit(DEFAULT_CHOICES))
    expect(readFileSync(join(dir, 'CLAUDE.md'), 'utf8')).toBe('mine')
    expect(out).toContain('건너뜀 (이미 있음): CLAUDE.md')
    expect(existsSync(join(dir, '.claude/settings.json'))).toBe(true)
  })

  it('has no line an interactive zsh would reject outside the heredocs', () => {
    const outside = toInstallScript(buildStarterKit(everything('python'))).replace(/<<'(\w+)'\n[\s\S]*?\n\1\n/g, '')
    expect(outside).not.toMatch(/^\s*#/m)
  })
})

// The hook scripts read JSON with jq, exactly as the page tells readers to install.
const hasJq = spawnSync('jq', ['--version']).status === 0

describe.runIf(hasJq)('generated hooks', () => {
  function project(testScript) {
    const dir = tempDir()
    execFileSync('git', ['init', '-q'], { cwd: dir })
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ scripts: { test: testScript } }))
    mkdirSync(join(dir, '.claude/hooks'), { recursive: true })
    writeFileSync(join(dir, '.claude/hooks/verify.sh'), content(buildStarterKit(everything('node')), '.claude/hooks/verify.sh'))
    return dir
  }
  const stop = (dir, active) =>
    spawnSync('bash', ['-c', JSON.parse(content(buildStarterKit(everything('node')), '.claude/settings.json')).hooks.Stop[0].hooks[0].command], {
      cwd: dir, env: { ...process.env, CLAUDE_PROJECT_DIR: dir }, input: JSON.stringify({ stop_hook_active: active }), encoding: 'utf8'
    })

  // The documented way to keep Claude working: exit 0 with only a JSON decision on stdout.
  const blockReason = (result) => {
    expect(result.status).toBe(0)
    const { decision, reason } = JSON.parse(result.stdout)
    expect(decision).toBe('block')
    return reason
  }

  it('sends a failing test back to Claude once, then lets it stop', () => {
    const dir = project('echo boom && exit 1')
    expect(blockReason(stop(dir, false))).toContain('boom')
    const second = stop(dir, true)
    expect(second.status).toBe(0)
    expect(second.stdout).toBe('')
  })

  // Claude Code reads exit 2 + blank stdout + "No such file" as a missing script and lets Claude stop.
  it('still blocks when the test output looks like a missing script', () => {
    const output = `Error: ENOENT: no such file or directory, open "a\\b"\nsh: can't open 픽스처.json\n`
    const dir = project('cat out.txt && exit 1')
    writeFileSync(join(dir, 'out.txt'), output)
    expect(blockReason(stop(dir, false))).toContain(output)
  })

  it('runs the tests where git cannot tell whether anything changed', () => {
    const dir = project('echo boom && exit 1')
    rmSync(join(dir, '.git'), { recursive: true })
    expect(blockReason(stop(dir, false))).toContain('boom')
  })

  it('skips the tests when nothing changed', () => {
    const dir = project('echo boom && exit 1')
    const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: dir })
    git('add', '-A')
    git('commit', '-qm', 'init')
    expect(stop(dir, false)).toMatchObject({ status: 0, stdout: '' })
  })

  it('lets Claude stop when tests pass', () => {
    expect(stop(project('exit 0'), false).status).toBe(0)
  })

  it('formats only matching files, with spaces in the path', () => {
    const settings = JSON.parse(content(buildStarterKit(everything('go')), '.claude/settings.json'))
    const command = settings.hooks.PostToolUse[0].hooks[0].command
    const dir = tempDir()
    const bin = join(dir, 'bin')
    mkdirSync(bin)
    writeFileSync(join(bin, 'gofmt'), `#!/bin/bash\necho "$2" >> "${dir}/log"\n`, { mode: 0o755 })
    const env = { ...process.env, PATH: `${bin}:${process.env.PATH}` }
    for (const file of ['a b.go', 'README.md']) {
      expect(spawnSync('bash', ['-c', command], { env, input: JSON.stringify({ tool_input: { file_path: file } }) }).status).toBe(0)
    }
    expect(readFileSync(join(dir, 'log'), 'utf8')).toBe('a b.go\n')
  })

  it('stops an edit of a protected file and lets others through', () => {
    const script = hookExamples('spring').find((e) => e.file.endsWith('protect-files.sh')).code
    const edit = (path) => spawnSync('bash', ['-c', script], { input: JSON.stringify({ tool_input: { file_path: path } }), encoding: 'utf8' })
    expect(edit('/app/.env').status).toBe(2)
    expect(edit('/app/src/Main.java').status).toBe(0)
  })
})
