// Links to the official Claude Code documentation and the day this guide was last compared with it.
// `npm run check:docs` re-runs that comparison; update DOCS_CHECKED_ON after it passes.

export const DOCS_CHECKED_ON = '2026-12-25'

export const docsUrl = (page, lang = 'ko') => `https://code.claude.com/docs/${lang}/${page}`
// Markdown source of the English original, which the Korean pages are translated from.
export const docsMarkdownUrl = (page) => `${docsUrl(page.split('#')[0], 'en')}.md`
