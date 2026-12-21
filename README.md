# حافظ · Hafez

نیت کن، حافظ را باز کنیم.

**Website:** https://snima.github.io/hafez/

مینا برایمان فال می‌گرفت. امسال جایش خالی‌ست. این صفحه را به یاد او نگه داشته‌ایم. بعد از هر فال، یک دعوت ساده هست: اگر دوست داشتی، برای گربه‌ها غذا بخر؛ یک کاسه غذا، به یاد مینا.

A standalone Persian, right-to-left Hafez poetry website. It has its own repository and GitHub Pages address.

## Poetry and provenance

- All **495 complete ghazals** from [Ganjoor's Hafez / Ghazals collection](https://ganjoor.net/hafez/ghazal/), from the official Ganjoor data export snapshot of **2026-12-13**, pinned to commit `f912d73a1acbf646a8638fffe21c9bbc75806102`.
- Original verse text only. Each poem retains its number, source URL, couplet count, and a digest of its original lines. Source comments, AI summaries, and modern paraphrases are not imported.
- All couplets are displayed in their original order. Search normalization affects matching only, never the displayed text.
- The decorative quotation comes from [ghazal 11](https://ganjoor.net/hafez/ghazal/sh11) and is checked against the imported text.
- This site follows Ganjoor's digital text and numbering. Textual variants exist between editions. It makes no unverified claim about a particular printed edition.
- Classical poems are in the public domain. Ganjoor is credited as the digital textual source. No modern commentary is republished, and no poetry or interpretation is generated at runtime.

## Experience

A random complete ghazal, direct links such as `#g255`, full-text Persian search, full collection browsing, browser-local bookmarks, copying a poem with its source, and sharing a direct poem link. Immediate repeats are avoided.

The optional cat-food invitation is a personal remembrance. No payment, pledge, donation collection, purchase flow, or tracking is involved. Nothing about Mina is stated beyond the words supplied by the requester.

Intentions are never requested or collected. Bookmarks remain in the visitor's browser. There is no account, analytics, backend, or external runtime dependency. GitHub hosting may record its ordinary technical access logs.

Fonts are self-hosted **Vazirmatn** and **Noto Naskh Arabic**, with their SIL Open Font License texts in `assets/`. The open-book, flower, and cat illustrations are original SVG markup.

## Preview and verification

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. Use an HTTP server rather than opening the HTML directly, because poetry data is loaded with `fetch`.

```sh
node --check assets/app.js
python3 scripts/verify.py
python3 scripts/verify.py --online
```

The offline check covers all original verse digests, collection completeness, source-link/number correspondence, asset references, page identity, and the exact decorative quotation. The original three ghazals were compared with separately downloaded Ganjoor pages.

`python3 scripts/import_ganjoor.py` retrieves original verse markup directly from Ganjoor. Changes in existing poem text or collection size require manual review; source updates are deliberately not automatic.

## Deployment

GitHub Pages: **Settings → Pages → Deploy from a branch → main → / (root)**. No build step is needed; `.nojekyll` disables Jekyll processing, and all runtime asset paths are relative to the project root.
