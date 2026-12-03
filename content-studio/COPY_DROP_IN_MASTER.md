# Future Champs - Copy & Media Drop-In Master Guide

Every public section of Future Champs is now wired to simple JSON files so you, Glenn, or an AI agent can add real copy, portraits, videos, gyms, and articles **without editing HTML or CSS**.

## 1. Glenn Singleton Jr. (Founder Photo, Quote & Bio)
- **File:** `founder/founder-data.json`
- **Photo path:** Drop headshot at `assets/founder/glenn-portrait.jpg`
- **How to publish:** Set `"portrait_url": "/assets/founder/glenn-portrait.jpg"`, update `"quote"` and `"bio_paragraphs"`, and set `"approved_by_founder": true`.
- **Updates automatically on:** `/` and `/founder/`.

## 2. Anchor 001, Shorts & Video Releases (`Watch`)
- **File:** `watch/videos.json`
- **How to publish:** Add/update an item with `"title"`, `"dek"`, `"lane"` (`start-here` | `in-their-corner` | `the-work` | `ringside`), `"duration"`, `"video_url"` (approved YouTube/Vimeo/CDN URL), and change `"status": "hold"` -> `"status": "published"`.
- **Updates automatically on:** `/watch/` (with live lane filtering).

## 3. Beginning Fighter Profiles (`Fighters`)
- **File:** `fighters/fighters.json`
- **How to publish:** Only after identity + guardian verification + Glenn sign-off, fill in `"name"`, `"gym"`, `"city"`, `"bio"`, `"video_url"`, set `"guardian_verified": true`, and flip `"status": "published"`.
- **Updates automatically on:** `/fighters/`.

## 4. Blog Articles & Dispatches (`The Corner`)
- **Tool:** `scripts/corner-cms.py` -> writes to `blog/posts.json` (and optionally syncs to Supabase)
- **Commands:**
  ```bash
  python3 scripts/corner-cms.py new --slug my-story --title "..." --dek "..." --lane start-here
  python3 scripts/corner-cms.py validate content-studio/drafts/my-story.json
  python3 scripts/corner-cms.py publish content-studio/drafts/my-story.json --approved-by "Glenn Singleton Jr."
  ```
- **Updates automatically on:** `/`, `/blog/`, `/blog/post.html`, and `/blog/feed.xml`.

## 5. New Independent Washington Gyms
- **File:** `gyms-and-corners/gyms.json` (directory source of truth) + copy any existing profile folder (e.g. `gyms-and-corners/barrons-boxing/`) for a full dedicated gym page.

## After Any Drop-In Edit
Run `bash scripts/build-site.sh` to verify the clean `dist/` bundle, commit, and deploy to Netlify.
