---
version: 1
slug: "src-views-home-vue"
primary_target: "src/views/Home.vue"
related_targets: ["src/App.vue","src/views/Part1.vue","src/views/Part2.vue","src/views/Part3.vue","src/views/Part4.vue"]
---

## Scope and mode

Whole site: the overview (`/`) and the four part pages (`/part1`..`/part4`), plus the app shell and a not-found route. Mode: Read. The reader wants to understand one Claude Code technique, copy its example into a terminal, and move on along the four-part path.

## Audience, job, constraints

Korean backend developers at a desk, terminal open beside the browser, office daylight, long Korean paragraphs plus code. Preserve every piece of content and copy meaning; keep MemoryHub attribution; no new claims.

## Direction contract

THESIS: The guide is a keyboard you learn to play: four parts are four rows of keys, each topic a keycap you press, each example the output you type. Refuses the category default of a dark terminal with neon-green accents and gradient feature cards.

OWN-WORLD: A custom mechanical keyboard colorway on a light aluminium case. Case ground cool grey #E3E6EA, alpha keycaps near-white #F7F8F9 with sculpted top highlight and a 3-4px bottom "skirt" shadow, modifier keycaps deep navy #1C2640 with pale legends, one accent keycap in signal yellow #FFC21A (the Enter key: primary action only). Code panels are navy modifier plastic with pale legends. One Hangul-capable grotesk (Pretendard) for everything; JetBrains Mono only for code and keycap legends. Radii 6-10px like real keycaps; no gradients, no glass, no emoji icons.

STORY: The reader sees the whole path as a keyboard, knows where they stopped (homing bump), presses a topic key, copies its example with a Copy key, and presses Enter to go to the next part.

FIRST VIEWPORT: Left 7 columns: no kicker; headline "Claude Code로 생산성 5배 올리기" at clamp(40px,6vw,76px), one-paragraph lede, primary yellow Enter-key button "설치부터 시작하기" (to the install steps) / "이어서 학습하기" plus secondary alpha key "이미 설치했다면 첫 수업으로" / "설치 방법 보기", then a text link to `/adopt` for team leads and the source blog link in the note. Right 5 columns: generated key-art of the keyboard colorway. Below the fold edge: the install steps ending in the first lesson, then the four-row roadmap keyboard, each row a part with its four topic keycaps.

FORM: Mechanical keyboard keycap set; candidate 5 of 7 on the ordered list (1 man page, 2 Seoul subway map, 3 exam workbook, 4 git graph, 5 keycap set, 6 field notebook, 7 slide deck); seed key baab9841. Signature interaction: topic tabs are keycaps that physically depress when active and respond to number keys 1-4; a homing bump marks the last-read topic.
Raise from cutting-bench select rail: state is a mark, not a hue (done = legend check, where you stopped = homing bump), persisted and re-flagged on return.
Raise from stage cyclorama: every topic state is deep-linkable (#topic) and text-equivalent.
Raise from design annual plate: one type family carries display and body; hairline discipline in the case plate.
Raise from literary quarterly: body measure held at 60-70 Hangul-mixed characters.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Build path

Code-led (unattended run; no answer mechanism reached; not stored in config).
