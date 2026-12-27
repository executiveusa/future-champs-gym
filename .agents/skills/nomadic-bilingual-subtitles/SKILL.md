---
name: nomadic-bilingual-subtitles
description: Creates burned-in English and Spanish dual subtitles in the locked NOMADIC design (big white English on top, gold natural Mexican Spanish below) for vertical video. Use for any subtitle, caption, subtitulos, bilingual, short or reel captioning task.
---

# Bilingual subtitles, NOMADIC design

Locked style, approved by the owner on 2026-12-09. Do not change fonts, colors or sizes without the owner's yes.

## Prompt (copy and paste)

```text
Make bilingual burned-in subtitles for [VIDEO FILE] in the locked NOMADIC design.
Follow .agents/skills/nomadic-bilingual-subtitles/SKILL.md exactly.

1. Transcribe the English audio with word timestamps (faster-whisper or similar).
   Listen back and fix names and misheard words. Never invent or reword a quote.
2. Cut the transcript into short cues at natural phrase breaks: one English line,
   about 27 characters. Start and end the video on complete sentences. Never cut
   the speaker off.
3. Translate each cue into natural Mexican Spanish. Translate meaning and tone,
   not word for word. Use expressions a Mexican would say out loud (chamba, nomás,
   a poco) only where they fit. No vosotros, coger or vale. No forced slang.
4. Look: English on top in WHITE #FFFFFF, Geist Bold, 56 px. Spanish below in
   GOLD #E8B84F, Geist Bold, 46 px. Thin black outline. Sizes are for a 720x1280 frame;
   scale them with the frame (1080x1920 is 84 px and 69 px). Never smaller.
5. Put the cues in cues.json and run scripts/make_ass.py, then burn the .ass file
   in with ffmpeg.
6. Check real frames from the finished video: both lines readable on a phone,
   inside the frame, not covering a face, timed to the voice. Show me the frames.
7. Do not post or publish. Wait for my yes.
```

If the source audio is Spanish, the order stays the same: English on top, Spanish below.

## Colors and type

| Element | Color | Font | Size at 720 wide |
|---|---|---|---|
| English line (top) | white `#FFFFFF` | Geist Bold | 56 |
| Spanish line (below) | gold `#E8B84F` | Geist Bold | 46 |
| Outline | black `#000000` | | 3 (EN), 2.5 (ES) |
| Title line 1 (optional) | off-white `#F4F1EA` | Boska Bold | 66 |
| Title line 2 (optional) | gold `#E8B84F` | Boska Bold Italic | 66 |
| Accent underline | gold `#E8B84F` | | |

ASS files store colors as blue-green-red: gold `#E8B84F` is `&H004FB8E8`.

## Layout (720x1280)

- Background: the footage, blurred and darkened.
- Sharp footage band: 720x372, top edge at y=388.
- English: centered, bottom of the text at y=1010.
- Spanish: centered, top of the text at y=1030.
- Optional title: centered at y=188 and y=258.

For full-screen footage keep the same two positions and check that no face is covered.

## Brand

This skill carries the NOMADIC **subtitle and layout design** only. NOMADIC is the owner's personal brand: in this project do not add the NOMADIC wordmark, the Culture Shock end card or NOMADIC footage. Use this project's own wordmark, or none.

## Build

`cues.json` is a list, times in seconds:

```json
[{"start": 0.0, "end": 2.4, "en": "Every fighter starts", "es": "Todo peleador empieza"}]
```

```bash
python3 .agents/skills/nomadic-bilingual-subtitles/scripts/make_ass.py cues.json subs.ass
ffmpeg -i input.mp4 -vf "ass=subs.ass:fontsdir=fonts" -c:v libx264 -crf 20 -c:a copy out.mp4
```

The input must already be 9:16. Add `--width 1080` for a 1080x1920 video.

Fonts (not stored here): Geist from https://github.com/vercel/geist-font and Boska from https://www.fontshare.com/fonts/boska. Put the .ttf or .otf files in `fonts/`. If a font is missing ffmpeg silently swaps in another, so look at a frame.

## Rules

- Spanish written by an agent is not native-checked. Say so when you hand the video over.
- Youth and private footage needs consent and owner approval before any use.
- Nothing is posted or published without the owner's yes.
