# Founder Section Drop-In Guide (Glenn Singleton Jr.)

The founder sections on `/` ([index.html](../../index.html)) and `/founder/` ([founder/index.html](../../founder/index.html)) are pre-wired so Glenn Singleton Jr. can drop in his approved headshot and firsthand biography in under 60 seconds without touching layout code.

## 1. Drop in Glenn's Portrait Photo
1. Save the approved headshot (recommended: `1200x1500` portrait JPEG or WebP, under 300 KB) to:
   ```text
   assets/founder/glenn-portrait.jpg
   ```
2. Open `founder/founder-data.json` and update:
   ```json
   "portrait_url": "/assets/founder/glenn-portrait.jpg",
   "approved_by_founder": true
   ```
3. Run `bash scripts/build-site.sh` (it automatically copies `assets/founder/` when present).

Both the homepage Founder Spread and `/founder/` will automatically replace the architectural `Portrait pending` frame with Glenn's real photograph (`object-fit: cover; object-position: center top`).

## 2. Update Glenn's Firsthand Biography
1. Replace the strings in `bio_paragraphs` inside `founder/founder-data.json` with Glenn's approved wording (no em-dashes, verified facts only).
2. Mirror the same paragraphs in `founder/index.html` so the static no-JS HTML stays 100% synchronized for search engines and screen readers.
