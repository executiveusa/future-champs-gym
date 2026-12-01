# Anchor 001 - Editorial Approval & Release Packet

**Record ID:** `FC-TC-ANCHOR-001`  
**Source Drive File:** `7e9334fa233135d3bcc115f01d3e93a5.mp4` (Drive ID: `1FHJhrclLmViRw0FJNSXhBQWicEMig6LC`)  
**Alternate Source (check for clean export):** `VID_20260913_052146_481.mp4` (Drive ID: `1JTeLW34YG4N5Et73lkS9wdRB75nTojcD`)  
**Technical Read:** `1:46`, vertical `864x1920`, H.264 / AAC  
**Current Public Status:** `HOLD` (do not publish until every gate below is checked)

## Approval Checklist for Glenn Singleton Jr.

| Gate | Status | Notes / Evidence Reference |
| :--- | :--- | :--- |
| Archive-level rights intake | Complete | `00_CONTEXT/VIDEO_DRIVE_INTAKE_2026-09-16.md` |
| Exact subject name & spelling | Pending | Confirm before any public title or caption |
| Minor / guardian permission status | Pending | Record guardian permission reference or N/A with reason |
| Clean-master / watermark decision | Pending | Confirm whether TikTok handle is acceptable or clean master exists |
| Verbatim transcript & WebVTT captions | Blocked on Drive token reconnect | Ready to extract via ffmpeg + transcription once Drive reconnects |
| 3 Short timestamps (Hook / Lesson / Corner) | Pending transcript | Cut sheet structured in `cut-sheet.json` |
| Public video host destination | Pending | YouTube unlisted/public or approved streaming URL |
| Final editorial sign-off (Glenn Singleton Jr.) | Pending | Required before moving status from `HOLD` to `APPROVED` |

## Packaging Plan (1 Source -> 5 Verified Outputs)
1. **Anchor Cut (45-90s vertical):** Subject's own words, burned/sidecar WebVTT captions, minimal score.
2. **Short 01 - Hook (15-30s):** Strongest self-contained opening statement.
3. **Short 02 - Lesson (15-30s):** What the gym teaches about discipline or learning.
4. **Short 03 - Corner (15-30s):** Who stands in their corner (coach, family, gym).
5. **The Corner Written Profile:** Drafted via `scripts/corner-cms.py new` -> reviewed -> published to `/blog/` and `/fighters/` once approved.
