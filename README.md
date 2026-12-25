# Claude Code Guide (Claude Code 마스터)

A four-part, Korean-language study guide that teaches backend developers how to use Claude Code in daily API, testing and deployment work, with copy-ready examples and progress saved in the browser.

Live: <https://claude-code-guide-ashy.vercel.app>

## Problem

Tips for terminal-based AI coding tools are usually scattered across blog posts. They don't fit together into an order you can follow, and you can't tell how far you've got.
This site turns a blog series ([MemoryHub](https://memoryhub.tistory.com)) into a structured course: 4 parts × 4 topics, each topic linkable, each example copyable and checked against the official documentation.
Three pages sit beside the course: a command dictionary (`/reference`) whose search also covers lessons, a starter-kit builder (`/starter`) that generates `CLAUDE.md`, `.claude/settings.json`, a hook and a skill for a chosen backend stack, and a one-page adoption review for team leads (`/adopt`) with benefits, costs and risks.
It remembers which topics you finished and where you stopped, with no account and no backend.

## Architecture

```mermaid
flowchart LR
  subgraph Build["Vite 7 build (static SPA)"]
    IDX["index.html + src/main.js"]
  end
  subgraph App["Vue 3 app in the browser"]
    R["vue-router (history mode)<br/>src/router/index.js<br/>/ · /part1-4 · /reference · /starter · /adopt · 404"]
    CUR[("src/data/curriculum.js<br/>4 parts x 4 topics<br/>single source of truth")]
    H["Home.vue<br/>roadmap + 'continue' card"]
    PL["PartLayout.vue<br/>topic keys, #hash, keyboard 1-4 / arrows, pager"]
    PV["Part1-4.vue<br/>topic explanations"]
    TP["TopicPanel.vue<br/>explanation + examples"]
    EX[("src/data/examples.js<br/>copy-ready examples, sources")]
    REF[("src/data/reference.js<br/>command dictionary")]
    RV["Reference.vue"] --> RS["domain/referenceSearch.js"]
  AD[("src/data/adopt.js<br/>benefits, risks, first steps")]
  AV["Adopt.vue"] --> AD
  GU["data/guides.js<br/>searchable lessons"] --> AD & CUR
  RV --> GU
    SV["Starter.vue"] --> SK["domain/starterKit.js"]
    CB["CodeBlock.vue"]
    CT["copyText.js<br/>Clipboard API -> textarea fallback"]
    UP["useProgress.js<br/>validated store, singleton"]
  end
  LS[("localStorage<br/>ccg:progress:v1")]
  V["Vercel<br/>vercel.json: SPA rewrite + immutable /assets cache"]

  IDX --> R
  R --> H & PV & RV & SV & AV
  RV --> REF
  PV --> PL
  PV --> TP --> EX
  TP --> CB --> CT
  H & PL & R --> CUR
  H & PL --> UP --> LS
  UP --> CUR
  V -. serves dist/ .-> IDX
```

Details: [`docs/architecture.md`](docs/architecture.md)

## Key technical decisions

- **One curriculum file drives everything.** The nav, home roadmap, topic keys, prev/next pager and progress validation all read `src/data/curriculum.js`, so adding a topic to the outline is one edit (commit `ad93dbf`). See [ADR 0001](docs/adr/0001-curriculum-as-single-source-and-hash-topics.md).
- **Topics are URL hashes, not routes.** `/part2#commit` is shareable. `resolveTopic` falls back to the first topic for unknown hashes, and the router's `scrollBehavior` keeps the page from jumping when only the hash changes (`src/router/index.js`, `src/components/PartLayout.vue`).
- **Examples are data, and tests hold them to the dictionary.** Every example in `src/data/examples.js` says where it is pasted (terminal, Claude prompt or a file). `tests/content.test.js` fails if one uses a flag, slash command or hook event that is missing from `src/data/reference.js`, and `npm run check:docs` compares that dictionary with the live official pages. See [ADR 0003](docs/adr/0003-examples-as-checked-data.md).
- **Generated files are tested by running them.** `src/domain/starterKit.js` is pure; its tests run the install script in `bash` and feed the generated hooks real hook input.
- **Progress is local and defensive.** `parseProgress` drops corrupt JSON, unknown topics and duplicates. When storage is blocked (private mode, quota), the store keeps working in memory (`src/composables/useProgress.js`). See [ADR 0002](docs/adr/0002-local-only-validated-progress-store.md).
- **Copy works in insecure or locked-down contexts.** `copyText` tries `navigator.clipboard`, then a hidden textarea with `execCommand('copy')`. If both fail, `CodeBlock.vue` selects the code and tells the reader to press Ctrl/⌘+C (`src/composables/copyText.js`).
- **Deep links on a static host.** Vue Router history mode, with `vercel.json` rewriting every path to `index.html`. Hashed `/assets/*` files get a one-year immutable cache.

## Run locally

Node 22 (Vite 7 needs Node 20.19+), npm.

```bash
npm ci
npm run dev       # http://localhost:5173
npm test          # vitest run
npm run build     # -> dist/
npm run preview   # serve dist/
npm run check:docs  # compare the dictionary with code.claude.com (needs network)
```

## Testing

On 2026-12-25, `npm test` (Vitest 3.2.7) reported **69 passed / 0 failed / 0 skipped** across 5 files:

| File | Covers |
|---|---|
| `tests/navigation.test.js` | curriculum shape, a content panel for every topic, hash → topic resolution, topic order, where “continue” leads, part order, `copyText` clipboard and fallback paths |
| `tests/progress.test.js` | corrupt/unknown data, persistence and reload, blocked storage, reset |
| `tests/content.test.js` | examples and sources for every topic, only known flags/commands/hook events, valid JSON, no comment lines in terminal examples, adoption page sources and copied summary, page titles |
| `tests/reference-search.test.js` | ranking, lessons in search results, decomposed Hangul, filters, odd input, shared links, stale-entry detection |
| `tests/starter-kit.test.js` | malformed saved choices, valid settings per stack, changed lines, settings that match the `/adopt` advice, the hooks lesson per stack, install script and generated hooks executed in `bash` (the hook tests need `jq` and are skipped without it) |

`.github/workflows/ci.yml` runs `npm ci`, `npm test` and `npm run build` on every pull request and every push to `main`. `npm run check:docs` is a manual check: it needs the network, and it proves that names still exist in the official docs, not that every sentence is right. There is no lint configuration, and the Vue components have no component or E2E tests.

## Limitations and next steps

- Topic explanations live inside `Part1-4.vue` as template markup. The outline, examples and dictionary are data.
- Claude Code changes often. Run `npm run check:docs`, review the changelog, then update `DOCS_CHECKED_ON` in `src/data/officialDocs.js`.
- All views are imported eagerly, so the whole guide ships as one JS bundle (235 KB, 83 KB gzip on 2026-12-25). In return, every page works offline once the site has loaded.
- Starter-kit files are a starting point. The reader still edits the structure and rules in `CLAUDE.md`.
- Progress is per browser. Nothing syncs across devices.
- The UI copy is Korean only.

## Project docs

- [`docs/architecture.md`](docs/architecture.md): components, data flow, failure handling
- [`docs/adr/`](docs/adr/): decision records
- `PRODUCT.md`: audience and purpose. `DESIGN.md`: the keycap design system. [`docs/asset-register.md`](docs/asset-register.md): image provenance (all generated, prompts embedded)

## Project structure

```
src/
  data/                     curriculum.js (outline), examples.js, reference.js, adopt.js, guides.js (search), install.js, officialDocs.js
  domain/                   pure rules: referenceSearch, starterKit, docsCheck
  composables/              progress and starter-choice stores, copy and download helpers
  components/               PartLayout, TopicPanel, TopicExamples, CodeBlock, ReferenceRow, CourseFinish, Tip
  views/                    Home, Part1-4, Reference, Starter, Adopt, NotFound
  router/                   index.js (routes, scrollBehavior), titles.js (document titles)
scripts/check-docs.mjs      compares the dictionary with the official docs
tests/                      Vitest unit tests
public/images/              generated hero, 404 and OG images (+ prompt sidecars)
vercel.json                 SPA rewrite, asset cache headers
```

## License

No license file. The previous README said "Private project", so treat it as all rights reserved. Guide content is based on the MemoryHub blog series.

## 한국어 요약

백엔드 개발자를 위한 Claude Code 실전 가이드입니다. 4개 파트 × 4개 주제를 키보드 키 모양 UI로 탐색하고, 주제마다 링크(`/part2#commit`)를 공유할 수 있습니다. 예제 코드는 버튼 한 번으로 복사하고, 완료 표시와 마지막 위치는 브라우저(localStorage)에 저장됩니다. Vue 3 + Vite 정적 SPA로 Vercel에 배포되며, 명령어 사전(`/reference`)에서 명령, 설정, 학습 주제를 검색하고, 팀 도입 검토(`/adopt`)에서 장점과 비용, 위험을 확인하고, 설정 만들기(`/starter`)에서 스택에 맞는 설정 파일을 생성할 수 있습니다.
