# 汉字工坊 · Hanzi Workshop

A personal, fully offline PWA for learning Mandarin from HSK 3 onward — reading, character recognition and grammar construction only. No accounts, no server, no network calls while studying. Everything is stored on the phone (IndexedDB) and can be exported as a JSON backup.

The full design lives in [docs/SPEC.md](docs/SPEC.md).

## Everyday features

- **5 minutes** or **Long session** next to the normal session
- **I know this** on new words, to skip what you already know (checked again after 5 days)
- **Help with stubborn words**: miss one on 3 different days and you see what you mix it up with, plus the option of a 2-week break
- **Word search** by hanzi, pinyin or English, with examples, audio and pausing
- Word reviews show the word marked inside a short sentence of words you know, when there is one
- Well-known words are also tested from meaning to hanzi
- **Short reads**: 50 tiny stories at the top of Reading, shown once you know every word
- **Listening** (on Today): hear a known sentence or word and pick its meaning, or its tones. Practice only; needs an offline Chinese voice on the phone
- A one-tap backup offer after a session when the last backup is over a week old

## Status — Milestone 6

- The HSK 5 course: the last 12 units (shown as *HSK 5 · Unit 1–12*), 720 new words and about 295 new characters on top of HSK 1–4 — the syllabus now runs from HSK 3 to the end of HSK 5
- 72 HSK 5 grammar points (果然, 万一, 未必, 何必…呢, 哪怕…也, 要不是, 一旦…就, 以便, 以免, 从而, 舍不得, 恨不得, 以…为, 将, 于, 被/为…所, 对…而言, 在…看来, 况且, 自从…以来, 趁, 凭, V来V去, V着V着, 总算, 不但不…反而, 与其说…不如说, 宁愿, 要么…要么, 并非, 莫非, 何尝, 之所以…是因为, 所, 之, 其, 尽管如此, 相反, 再说, 反正, 至今, 不料 …), each with 18 slot-annotated sentences
- 28 HSK 5 reading passages (250–500 characters, including four cumulative reviews) and 47 new contrast drills
- Every HSK 5 word is used in at least 3 sentences or passages; HSK 5 units unlock after HSK 4 Unit 12

## Milestone 5

- The HSK 4 course: 12 more units (shown as *HSK 4 · Unit 1–12*), 602 new words and 345 new characters on top of HSK 1–3
- 72 HSK 4 grammar points (竟然, 难道, 即使, 无论, 既然, 与其…不如, 宁可, 由于…因此, 随着, 受到, 根据, 作为, 非…不可, 难怪, 幸亏, 何况, 不是…而是, 再…也, 据说, 可见, 甚至 …), each with 18 slot-annotated sentences
- 28 HSK 4 reading passages (longer: 150–350 characters) and 74 new contrast drills
- HSK 4 units unlock after HSK 3 Unit 12, by the same rule as before

## Milestone 4

- The full HSK 3 course: 12 units, 497 new words on top of the 500-word HSK 1–2 base, all 96 grammar patterns (potential complements, 把, 被, 是…的, 连…都, conditionals, the conjunction pairs, narrative connectives, separable verbs)
- 28 reading passages (two per unit plus four cumulative reviews), every pattern appearing in at least one
- 155 contrast drills, 392 fill-in-the-gap items, 33 transformations
- Backup import can **merge** or **replace**, and any import can be undone from Settings
- `reports/coverage.md` tracks content coverage against the spec targets
- Content top-up (v0.4.1): every pattern now has at least 15 practice sentences and every HSK 3 word appears in at least 3 sentences or passages

## Milestone 3

- Reading: 14 graded passages (two per unit for Units 1–6 plus reviews after Units 3 and 6), each locked until you know 95% of its words, with a one-tap "queue the missing words" button
- X-ray mode: clause shading, subordinate clauses, time/place/complement underlines, topic and modifier marks, colour-linked connective pairs
- Inference-style questions (who/why/order/what it means) with evidence highlighted in the passage
- Error engine: weakness scores per mistake type, automatic 5-item focus drills, "Try a twin" after a wrong answer, and a weakness map with 30-day trends
- Units 4–6 (127 words, 24 patterns: 得 complements, results, directions, existentials)

## Milestone 2

- Grammar track live for Units 1–3 (24 HSK 3 patterns): Slot Builder, transformations, minimal pairs, cloze, plus sentence-judgement drills for weak HSK 1–2 grammar
- Constraint-based order grader that names the mistake (time word after verb, adverb position, 了 placement, 比 order, …)
- Rule cards with slot-coloured examples; units unlock as the previous unit's grammar and words are learned
- Build-time sentence generators with a review report in `reports/gen-samples.md`

## Milestone 1

- Offline PWA shell (service worker precache, CSP `connect-src 'self'`, persistent storage request)
- Dual-track FSRS engine (`ts-fsrs`), automatic ratings from correctness and response time
- Coverage gate (i+1) and exposure pool
- Pinyin fading with tap-to-peek (pinyin, meaning, radical and components, look-alike warnings)
- Adaptive HSK 1–2 calibration, with gaps fed into sessions as a bridge queue
- Exercises: word recognition (in context when a gated sentence exists) and look-alike character discrimination
- Content: 500 HSK 1–2 words, Unit 1 (42 words, 8 grammar patterns with notes and sentence banks), 525 characters, 16 look-alike sets
- JSON backup export (Android share sheet) and import with checksum and an automatic snapshot

Word lists, glosses, character breakdowns and grammar notes are compiled for this project and marked **provisional** until reconciled against an official HSK list.

## Install on Android

1. Open the GitHub Pages URL in Chrome.
2. Menu ⋮ → **Install app** (or **Add to Home screen**).
3. Open it once while online; after that it works in airplane mode.

## Develop

```bash
npm install
npm run dev          # local dev server
npm test             # unit tests (vitest)
npm run build        # compile content, validate, typecheck, build
npm run check-offline  # scan the build for runtime network references
```

Word ids are permanent, because saved progress points at them. They live in `content/src/word-ids.txt`: new words are added there automatically by `npm run content` (commit the file), and its header explains how to correct or remove a word.

Content is authored in compact form under `content/src/` and compiled to `content/dist/bundle.json` by `npm run content`, which also validates schemas, references and the coverage gate for every sentence.
