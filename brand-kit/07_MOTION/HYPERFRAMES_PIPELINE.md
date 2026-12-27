# Future Champs — HyperFrames Video Production Pipeline (`07_MOTION/`)

Canonical HTML-to-MP4 motion graphics and documentary finishing workflow for **Future Champs** (and shared Barron's Boxing partner cuts via `executiveusa/barrons-boxing-workspace`).

## Locked Toolchain
- **Renderer CLI:** `npx hyperframes@0.10.75` (`https://github.com/heygen-com/hyperframes`)
- **Installed Skills:** `hyperframes`, `hyperframes-cli`, `reverse-any-video`, `duo` (`heygen-com/hyperframes-community-skills/skills/duo`), `cinematic-video-studio`, `vibe-engineering`, `stop-slop`, `human-voice`
- **Audio & Mastering:** `ffmpeg` (`-16 LUFS` / `-2 dBTP` EBU R128), `faster-whisper` (verbatim word-level captions), open-source spun-brass Las Vegas fight bell (`brand-kit/07_MOTION/vegas-fight-bell.wav`)
- **Canonical Footage Sources (Private on Drive — Never Commit Raw Video to Git):**
  - Nomad Boxing Club (Fists of Fury 2): `1G3MUd8wWztOefuJex32AFnMe46IyJpR_`
  - Barron's Boxing (New Footage): `1R7WQBPofgB8xEW4q42vG5RWg-6_2ndHd`
- **Final Approved Clips Destinations (Inside `Glenn | Future Champs / 02 Edited Masters`):**
  - `executiveusa/future-champs-gym`: `1mPgN0g0-qFJVVVe2XMzFo1vsxrQy7qX7` (https://drive.google.com/drive/folders/1mPgN0g0-qFJVVVe2XMzFo1vsxrQy7qX7)
  - `executiveusa/barrons-boxing-workspace`: `1lWysWnQ9WkFG-c9GTFmo77haCmpbxNNR` (https://drive.google.com/drive/folders/1lWysWnQ9WkFG-c9GTFmo77haCmpbxNNR)

## Standard Render Specs
| Format | Resolution | FPS | Codec / Audio | Standard Ending |
| --- | --- | --- | --- | --- |
| **Vertical Documentary Short (Reels / TikTok / Shorts)** | `1080×1920` (9:16) | `30` or `60` | H.264 High@4.1 (`yuv420p`, `+faststart`), AAC 192k (`-16 LUFS`) | `shorts-wordmark-outro.html` (all-black Round 8 reveal + `vegas-fight-bell.wav`) |
| **Duo Foldable Comparison (`duo` rig)** | `1448×1086` | `30` | H.264 High@4.1 (`yuv420p`, `+faststart`), AAC 192k (`-16 LUFS`) | Locked `plate.png` bezel — never alter geometry |
| **Instagram Feed Promo** | `1080×1350` (4:5) | `30` | H.264 High@4.1, AAC 192k (`-16 LUFS`) | Future Champs wordmark + Vegas bell |

## Mandatory Pre-Delivery QA Gate
1. **Verify streams (`ffprobe`):** exact resolution, frame rate, `yuv420p`, non-empty audio stream.
2. **Verify loudness:** `ffmpeg -i output.mp4 -af loudnorm=I=-16:TP=-2:LRA=11:print_format=json -f null -`
3. **Visual QA Contact Sheet:** Render a `3×3` contact sheet (`ffmpeg -i output.mp4 -vf "fps=...,scale=480:-1,tile=3x3" -frames:v 1 qa_sheet.jpg`) and inspect visually for zero black frames, zero text clipping, and accurate verbatim captions.
4. **Owner Approval Gate:** All review cuts remain private until Glenn confirms subject/guardian rights and approves publication.
