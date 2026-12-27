---
name: ppv-fight-card-studio
description: Build HBO / Pay-Per-View grade boxing fight posters and animated HyperFrames promo videos for Future Champs and Barron's Boxing from uploaded real fighter photos or vision-selected frames pulled from raw ring footage. Zero AI-generated athletes.
---

# PPV Fight Card Studio (`ppv-fight-card-studio`)

Turn real fighter portraits — or two unknown fighters extracted via Vision from raw sparring/fight video — into **HBO / Pay-Per-View grade face-off fight posters (`PNG`) and animated promo videos (`MP4` via HyperFrames)** branded for **Future Champs**, **Barron's Boxing**, or **Co-Branded (`Future Champs × Barron's Boxing`)**.

## Brand Asset Paths (Locked Vectors)
- **Future Champs:** `brand-kit/01_LOGOS/fc-wordmark-white.svg`, `assets/fonts/round8-four.otf`, `brand-kit/07_MOTION/vegas-fight-bell.wav`
- **Barron's Boxing:**
  - In `future-champs-gym`: `brand-kit/09_PARTNER_BARRONS/barrons-wordmark-{red,white,ink}.svg`, `barrons-lion-emblem-{gold,mono}.svg`, `barrons-lion-emblem-transparent.png`
  - In `barrons-boxing-workspace`: `_shared/brand/barrons-wordmark-{red,white,ink}.svg`, `barrons-lion-emblem-{gold,mono}.svg`, `barrons-lion-emblem-transparent.png`

## Two Fighter Input Modes

### Mode A — Uploaded Fighter Portraits (Fastest & Highest Quality)
1. Accept `fighter_a.jpg/png` and `fighter_b.jpg/png` (chest-up, stance, or face-off pose).
2. Remove busy gym backgrounds cleanly (`rembg` / U2-Net alpha cutout) so both fighters drop seamlessly into the dark arena lighting.
3. Apply matched rim-light + contrast grading so two fighters shot in different rooms look lit by the same arena rig.

### Mode B — Vision Extraction From Raw Ring Video (Unknown Fighters)
1. Sample candidate frames every `1.5s` from a raw ring MP4 via `ffmpeg`.
2. Inspect contact sheets with **Vision** to pick the sharpest isolated frame of Fighter A and Fighter B (minimal motion blur, clear stance/headgear/expression).
3. Crop each fighter, run background removal + upscale/sharpen, and composite into the PPV face-off card.
4. **Factual Rule:** If fighter names/records are unknown, label them honestly (`BLUE CORNER` / `RED CORNER` or `LOCAL MATCHUP · TBA`) — **never invent names, records, or fight results.**

## Visual Archetypes
- **`hbo-arena`:** Dual chest-up fighters under dramatic blue/crimson stadium spotlights, bold top fighter names, framed `DATE` + `TIME` corner boxes, giant `FIGHT NIGHT` banner across the waist seam, venue/URL footer.
- **`grit-staredown`:** Profile nose-to-nose face-off on gritty concrete/smoke backdrop, fiery crimson `A VS B` banner across the chest seam, weight class + `BOXING NIGHT FIGHT` display lockup, ticket/venue strip.

## Quick Render Command
```bash
python3 .agents/skills/ppv-fight-card-studio/scripts/render_fight_card.py fight_card.json --out-dir ./out
# Optional: render the generated HyperFrames HTML to a 30fps MP4 with Vegas fight bell
npx --yes hyperframes@0.10.75 render ./out/ppv_promo.html --output ./out/ppv_promo.mp4
```

## Non-Negotiable Rules
- **Real Fighters Only:** Never generate fake AI athletes.
- **Consent & Youth Gate:** Youth/minor fighters require guardian permission and owner approval (Glenn / Coach Doc) before any public release.
- **No Unverified Claims:** Keep `DATE & VENUE TBA` whenever details are not yet confirmed.
- **Bilingual Subtitles:** If voiceover/interview audio is added, follow `.agents/skills/nomadic-bilingual-subtitles/SKILL.md` (White Geist Bold EN on top, Gold `#E8B84F` Mexico City ES below).
