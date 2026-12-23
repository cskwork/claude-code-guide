# 0003. Examples and commands are data that tests and a docs check hold to the official documentation

- Status: accepted (2026-12-24)
- Code: `src/data/examples.js`, `src/data/reference.js`, `src/domain/docsCheck.js`, `scripts/check-docs.mjs`, `tests/content.test.js`

## Context

Examples were string constants inside `Part1-4.vue`. By December 2026 many no longer worked: `claude --plan`, `claude --think harder`, hook names such as `pre-commit` and `post-response`, `.claude/template.json`, and `tail -f | claude`. Nothing in the repository could notice. One copy button also mixed terminal commands, prompts and `#` comments, which an interactive zsh rejects.

## Decision

- Each example is one record with a destination: `shell`, `prompt` or `file` (with its path).
- `reference.js` is the only list of commands, flags, keys, hook events and files. Each entry names its official page.
- `npm test` checks offline that examples and generated files use only names in that list.
- `npm run check:docs` checks online that every name still appears on its official page and is not marked removed. It runs by hand, because CI should not fail when someone else's site changes.
- The UI shows the date of the last check (`DOCS_CHECKED_ON`).

## Consequences

- A new example that uses an unknown command fails the tests until the dictionary has it.
- The check proves that names exist, not that the prose is right. A person still reads the docs.
- Examples from outside projects (DBHub, claude-context) are not covered by the check and are labeled as external.
