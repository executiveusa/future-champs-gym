# Future Champs - Product Roadmap (`BuilderOS`)

**Current Stage:** `MVP COMPLETE / PREVIEW VERIFIED` (Branch: `feat/editorial-media-hq-2026-12-01`)

## Phase 1 - Editorial Shell & Brand Foundation
- [x] Establish Dark Documentary Ink design system (`assets/future-champs.css`) with boxing typography (`Cormorant Garamond`, `Barlow Condensed`, `IBM Plex Sans`, `Round 8` SVG wordmark)
- [x] Apply Top-1% zero-hard-edge sculptural radii (`999px` capsules, `20-24px` surfaces) and `[0.22, 1, 0.36, 1]` scroll transitions
- [x] Lock Steve Krug 5-link desktop nav + accessible `Escape`-dismissible mobile slide-over drawer (`>= 44x44px` touch targets)
- [x] Build Founder spread and dedicated `/founder/` + `/our-story/` pages for Glenn Singleton Jr. and Glenn "TOJO" Singleton Sr. lineage
- [x] Add 60-second drop-in portrait/bio manifest (`founder/founder-data.json` + `content-studio/founder/DROP_IN_GUIDE.md`)

## Phase 2 - Washington Boxing Directory & AI-Agent Blog (`The Corner`)
- [x] Consolidate 3 sourced Northwest Washington gyms (Summers Boxing Club, Barron's Boxing, Nomad Boxing Club) + `coaches/` + `gyms-and-corners/gyms.json`
- [x] Upgrade `/blog/` and `/blog/post.html` with interactive lane filters, dual Supabase + `blog/posts.json` feed, sanitized long-form reader, and `blog/feed.xml` RSS 2.0
- [x] Build AI-agent editorial CLI (`scripts/corner-cms.py`: `new`, `validate`, `publish --approved-by`, `list`) + `content-studio/AI_EDITORIAL_WORKFLOW.md`
- [x] Add JSON-LD structured data (`Organization`, `Blog`, `Person`) and updated `sitemap.xml`

## Phase 3 - MVP Conversion & Release Readiness
- [x] Add working Netlify Forms email dispatch opt-in (`corner-dispatch`) on `/`
- [x] Add working adult-only (18+) story & partnership intake form (`story-inquiry`) + 3 partnership tracks on `/get-involved/` and `/get-involved/thank-you/`
- [x] Create safe public bundle builder (`scripts/build-site.sh`) + update `netlify.toml` (keeping `scripts/build-coming-soon.sh` as one-line rollback)
- [x] Pass 90/90 Playwright Chromium checks across 9 viewports (`320x568` to `1440x900`) with 0 horizontal overflow and 0 errors

## Phase 4 - Production Launch & First Approved Media (Owner-Gated)
- [ ] Push `feat/editorial-media-hq-2026-12-01`, complete independent PR review, merge to `main`, and deploy to Netlify (`5bbdaebc-7ad1-48ed-b4c7-9ef113d63de6`)
- [ ] Verify live `https://futurechamps.netlify.app/` and `https://futurechampsgym.org/` (`PRODUCTION VERIFIED`)
- [ ] Reconnect Google Drive and complete Anchor 001 transcript, WebVTT captions, 3-Short timestamps, and Glenn's editorial sign-off
- [ ] Drop in Glenn Singleton Jr.'s approved headshot (`assets/founder/glenn-portrait.jpg`) and firsthand bio
- [ ] Replace deferred opening-film knockdown clip (`scene="round"`) with real Seattle gym footage or 2-cut physical sequence
- [ ] Confirm formal Washington State Social Purpose Corporation (RCW 23B.25) filing status when ready
