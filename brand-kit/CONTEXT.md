# Future Champs Brand Kit — ICM Router (`brand-kit/`)

Canonical studio brand deliverables for **Future Champs** (Seattle · Pacific Northwest). Any agent designing pages, thumbnails, Shorts, broadcast lower-thirds, merch, or social assets must pull from this folder rather than inventing logos, icons, or colors.

## Folder Map (Walk Test Index)

| Folder | Contents | Primary Use |
| --- | --- | --- |
| `01_LOGOS/` | Round 8 Wordmarks (`ink`, `white`, `crimson` SVG + `@4x` PNG), FC Athletic Monograms (SVG + `1024px` PNG), Seattle & The Corner lockups (SVG), Official Athletic Seal (`fc-badge-seal.svg` + `1024px` PNG) | Web headers, print, apparel, press kits, video end-cards |
| `02_ICONS/` | 17 custom `24×24` SVG icons (`2px` stroke, `round` caps/joins, `currentColor`): 12 boxing/editorial UI icons + 5 vector social platform icons (`social-instagram.svg`, `social-tiktok.svg`, `social-facebook.svg`, `social-youtube.svg`, `social-x.svg`) | UI, navigation, editorial tags, mobile buttons, social links |
| `03_TYPOGRAPHY/` | `round8-four.otf` display font + `TYPOGRAPHY_SPEC.md` | Hero H1, Page H1, broadcast title cards |
| `04_COLORS/` | `tokens.json` (W3C + print CMYK) + `tokens.css` (Light & Dark) | Figma import, CSS variables, print & motion palettes |
| `05_SOCIAL_AND_BROADCAST/` | `og-share-1200x630.png`, `youtube-banner-2560x1440.png`, `facebook-cover-1640x924.png`, `x-header-1500x500.png`, `linkedin-banner-1584x396.png`, `avatar-profile-1080x1080.png`, `instagram-feed-4x5-1080x1350.png`, `instagram-story-reel-9x16-1080x1920.png`, `tiktok-cover-safezone-1080x1920.png`, 5 IG Highlight covers (`1080×1080`), transparent `lower-third-broadcast-1920x1080.png`, `broadcast-bug-watermark.{svg,png}` | TikTok, Instagram, Facebook, YouTube, X, LinkedIn, OpenGraph, Premiere / DaVinci Resolve overlays |
| `06_FAVICONS/` | `favicon.svg`, `favicon-32x32.png`, `apple-touch-icon-180x180.png`, `icon-512x512.png` | Browser tabs, iOS home screen bookmarks |
| `07_MOTION/` | `HYPERFRAMES_PIPELINE.md` (locked `heygen-com/hyperframes` + `duo` + `reverse-any-video` runbook), `shorts-wordmark-outro.html` (HyperFrames 9:16 · 60fps · all-black outro), `fighter-video-templates.html` (upload-any-real-fighter HyperFrames Studio), `REFERENCE_SOURCES.md` (locked PosterMyWall boxing fight reference library), `vegas-fight-bell.wav` (open-source 44.1kHz stereo spun-brass bell), `generate_vegas_bell.py`, `README.md` | Standard Shorts end-card, HyperFrames HTML-to-MP4 rendering, `duo` side-by-side clips, fight bell audio |
| `08_BOXING_AND_BEIGNETS/` | Co-brand lockups (`boxing-and-beignets-lockup-{dark,light}.{svg,@4x.png}`), IG 4:5 flyer (`1080×1350`), Story/TikTok 9:16 flyer (`1080×1920`), Facebook Event cover (`1920×1005`), **Dark Bar Handout Proof** (`boxing-and-beignets-bar-handout-proof.pdf`), **Vintage Letterpress Fight Poster Proof** (`boxing-and-beignets-fight-poster-proof.pdf` + front/back PNGs), lossless sponsor logos (`sponsor-macs.png`, `sponsor-kupuri.png`) | **Future Champs × Taste of Nawlins** recurring *Boxing & Beignets* pop-ups and print bar handouts supporting local Washington gyms |
| `future-champs-brand-kit-v1.zip` | Complete packaged ZIP of all 8 folders above | Client / partner / designer handoff |

## Non-Negotiable Brand Rules
- **Wordmark:** Always use the pure vector `future-champs-round8.svg` / `01_LOGOS/fc-wordmark-*.svg`. Never distort, outline, or add drop shadows.
- **Colors:** Daylight Puget Mist (`#F4F6F7`), Overcast Mist (`#E9EDF0`), Deep Ink (`#111820`), Puget Slate (`#16222A`), Evergreen Slate (`#182B24`), Corner Crimson (`#C81D25`, `<= 10%` visual area), Sound Midnight Dark (`#0E151B`).
- **Geometry:** Oval pill buttons/badges (`9999px`) and smooth rounded cards/media frames (`18px–20px`). Zero harsh square wireframe boxes.
- **Media:** Real documentary photography only. Never invent athletes or use AI stock fighters.
- **Public Web Mirror:** Web-optimized copies of the active favicon, Apple touch icon, and OG card live in `assets/brand/`; the custom display font lives in `assets/fonts/round8-four.otf`. Do not ship the full `brand-kit/` archive to public `dist/`.
