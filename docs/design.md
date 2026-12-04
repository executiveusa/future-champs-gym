# Future Champs Design System (`design.md`)

```yaml
design_system:
  name: "Future Champs - Bright Editorial Daylight"
  version: "3.0.0"
  mode: "light"
  governing_idea: "Every fighter starts somewhere. Future Champs documents the work before the spotlight."
  visual_world: "Seattle boxing documentary / daylight broadsheet publication"
  emotional_target: "Earned possibility"
  motion_thesis: "bell -> cut -> breath -> impact -> stillness"

tokens:
  color:
    bg: "#faf8f4"
    bg_elevated: "#f1ece3"
    bg_card: "#ffffff"
    ink: "#111317"
    ink_soft: "#3b4048"
    muted: "#555c66"
    red: "#b81d2a"
    red_hover: "#991621"
    line: "rgba(17, 19, 23, 0.12)"
    line_strong: "rgba(17, 19, 23, 0.22)"

  typography:
    serif_display: "\"Cormorant Garamond\", Georgia, \"Times New Roman\", serif"
    athletic_utility: "\"Barlow Condensed\", \"Archivo Narrow\", \"Arial Narrow\", Arial, sans-serif"
    body_sans: "\"IBM Plex Sans\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", Arial, sans-serif"
    wordmark_svg: "/assets/future-champs-round8.svg"
    min_body_px: 16
    max_body_measure_ch: 65

  radius:
    pill_cta: "999px"
    card: "20px"
    showcase_frame: "24px"
    form_input: "14px"

  layout:
    max_container: "1280px"
    reader_container: "740px"
    desktop_nav_height_max: "74px"
    desktop_nav_link_count: 5
    min_touch_target_px: 44

  motion:
    easing: "cubic-bezier(0.22, 1, 0.36, 1)"
    reveal_distance_px: 18
    reveal_duration_ms: 620
    reduced_motion: "instant opacity 1, transform none"
```

## Rationale & Guardrails

1. **Dark Documentary Ink Lock:** One locked obsidian theme (`#0e0f12` ground, `#15181f` elevated bands, `#f2efe9` warm bone text, `#b81d2a` Future Red accent) aligns the publication seamlessly with the opening film and Pacific Northwest documentary tone.
2. **Zero Hard Edges:** All buttons, filter pills, status tags, and utility controls use `999px` stadium capsules (`padding: 0 24px`). Documentary frames and feature plates use `24px` corners; directory asides and story cards use `20px` corners.
3. **Steve Krug Navigation Discipline:** Desktop header stays strictly to 5 links (`The Corner`, `Watch`, `Gyms`, `Founder`, `About`) + 1 primary capsule CTA (`Suggest a story`) on a single line (`<= 74px`). Mobile (`<= 960px`) collapses to an `Escape`-dismissible slide-over drawer with `>= 48px` row targets.
4. **Copy & Truth Discipline:** Zero em-dashes (`—`), zero en-dashes (`–`), zero raw placeholders, zero AI-generated athlete portraits, and zero unverified claims.
