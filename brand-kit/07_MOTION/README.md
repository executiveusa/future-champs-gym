# 07_MOTION — Future Champs HyperFrames Shorts Outro

- **Composition:** `shorts-wordmark-outro.html`
- **Format:** `1080×1920` (9:16 Vertical Shorts / Reels / TikTok)
- **Frame Rate & Duration:** `60fps` · `3.0 seconds` (`180 frames`)
- **Deterministic Seek Hook:** `window.__setTime(seconds)` (pass `?render=1` to hide preview controls and lock exact `1080×1920` canvas).

## Timeline
- `0.00s – 0.45s`: Arena radial light settles in + Corner Crimson (`#C81D25`) ring-rope line snaps across (`scaleX: 0 -> 1`).
- `0.18s – 1.05s`: All 12 pure vector `<path>` letters of the **Future Champs Round 8** wordmark sweep upward behind a clean mask with a `32ms` athletic stagger.
- `0.88s – 1.46s`: `SEATTLE · PACIFIC NORTHWEST` crimson pill and `FUTURECHAMPSGYM.ORG` lock into place.
- `1.46s – 2.65s`: Clean editorial hold.
- `2.65s – 3.00s`: Broadcast fade-to-black tail for seamless cuts at the end of every Short.

## Render to 60fps MP4 (HyperFrames / FFmpeg)
```bash
# Using HyperFrames CLI:
npx hyperframes render brand-kit/07_MOTION/shorts-wordmark-outro.html \
  --width 1080 --height 1920 --fps 60 --duration 3.0 \
  --output future-champs-shorts-outro-1080x1920.mp4
```
