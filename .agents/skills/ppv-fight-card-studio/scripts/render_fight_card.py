#!/usr/bin/env python3
"""Render an HBO / PPV-grade fight poster PNG + HyperFrames animated promo HTML from fight_card.json."""
import argparse
import base64
import json
import os
from playwright.sync_api import sync_playwright


def b64(path):
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("ascii")


def build_html(cfg, animated=False):
    brand = cfg.get("brand", "co-brand")  # future-champs | barrons | co-brand
    style = cfg.get("style", "hbo-arena")  # hbo-arena | grit-staredown
    w, h = (1080, 1920) if animated else (1080, 1350)

    fa_img = f"data:image/png;base64,{b64(cfg['fighter_a_image'])}" if cfg.get("fighter_a_image") and os.path.exists(cfg["fighter_a_image"]) else ""
    fb_img = f"data:image/png;base64,{b64(cfg['fighter_b_image'])}" if cfg.get("fighter_b_image") and os.path.exists(cfg["fighter_b_image"]) else ""
    barrons_svg = f"data:image/svg+xml;base64,{b64(cfg['barrons_wordmark'])}" if cfg.get("barrons_wordmark") and os.path.exists(cfg["barrons_wordmark"]) else ""
    lion_png = f"data:image/png;base64,{b64(cfg['barrons_lion'])}" if cfg.get("barrons_lion") and os.path.exists(cfg["barrons_lion"]) else ""
    fc_svg = f"data:image/svg+xml;base64,{b64(cfg['fc_wordmark'])}" if cfg.get("fc_wordmark") and os.path.exists(cfg["fc_wordmark"]) else ""
    font_b64 = b64(cfg["round8_font"]) if cfg.get("round8_font") and os.path.exists(cfg["round8_font"]) else ""

    bg_css = (
        "radial-gradient(620px 420px at 26% 14%, rgba(30, 118, 220, 0.42), transparent 68%),"
        "radial-gradient(620px 420px at 74% 14%, rgba(200, 29, 37, 0.44), transparent 68%),"
        "linear-gradient(180deg, #070B12 0%, #0D141F 55%, #06080B 100%)"
        if style == "hbo-arena"
        else "radial-gradient(700px 500px at 50% 30%, rgba(200, 29, 37, 0.32), transparent 72%),"
             "linear-gradient(180deg, #1B1D20 0%, #101215 62%, #08090B 100%)"
    )

    gsap_tag = '<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>' if animated else ""
    gsap_script = """<script>
(() => {
  const tl = gsap.timeline({ paused: true });
  tl.from('#fa', { x: -120, opacity: 0, duration: 0.75, ease: 'power3.out' }, 0.15);
  tl.from('#fb', { x: 120, opacity: 0, duration: 0.75, ease: 'power3.out' }, 0.25);
  tl.from('#banner', { scale: 1.15, opacity: 0, duration: 0.6, ease: 'expo.out' }, 0.85);
  tl.from('#footer', { y: 40, opacity: 0, duration: 0.6, ease: 'power2.out' }, 1.25);
  window.__timelines = window.__timelines || {};
  window.__timelines['ppv-card'] = tl;
})();
</script>""" if animated else ""

    brand_top = ""
    if brand in ("barrons", "co-brand") and barrons_svg:
        brand_top += f'<img class="brand-b" src="{barrons_svg}" alt="Barron\'s Boxing">'
    if brand == "co-brand" and fc_svg:
        brand_top += '<span class="brand-x">&times;</span>'
    if brand in ("future-champs", "co-brand") and fc_svg:
        brand_top += f'<img class="brand-fc" src="{fc_svg}" alt="Future Champs">'

    fa_html = f'<img src="{fa_img}" alt="Fighter A">' if fa_img else '<div class="ph"><span>BLUE CORNER</span><strong>UPLOAD FIGHTER A</strong></div>'
    fb_html = f'<img src="{fb_img}" alt="Fighter B">' if fb_img else '<div class="ph"><span>RED CORNER</span><strong>UPLOAD FIGHTER B</strong></div>'
    lion_bg = f'<img class="lion-wm" src="{lion_png}" alt="">' if lion_png else ""

    return f"""<!doctype html>
<html><head><meta charset="utf-8">{gsap_tag}<style>
@font-face {{ font-family:'Round 8 Four'; src:url('data:font/otf;base64,{font_b64}') format('opentype'); }}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:{w}px;height:{h}px;overflow:hidden;background:{bg_css};color:#FFF9EF;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;position:relative;}}
#root{{width:{w}px;height:{h}px;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;padding:54px 52px 50px;}}
.lion-wm{{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);width:520px;opacity:0.14;mix-blend-mode:screen;pointer-events:none;}}
.top-brands{{display:flex;align-items:center;justify-content:center;gap:22px;z-index:5;}}
.brand-b{{height:42px;}}
.brand-fc{{height:34px;}}
.brand-x{{font-size:28px;font-weight:900;color:#D81920;}}
.fighters-head{{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;text-align:center;margin-top:16px;z-index:5;}}
.fname{{font-family:'Round 8 Four',sans-serif;font-weight:400;font-size:74px;line-height:0.9;text-transform:uppercase;letter-spacing:0.02em;text-shadow:0 8px 28px rgba(0,0,0,0.85);}}
.vs-pill{{background:#D81920;color:#FFF;font-family:'Round 8 Four',sans-serif;font-size:44px;padding:8px 22px;border-radius:9999px;border:3px solid #FFF9EF;}}
.corner-boxes{{position:absolute;top:245px;left:48px;right:48px;display:flex;justify-content:space-between;z-index:6;pointer-events:none;}}
.cbox{{border:2.5px solid rgba(255,249,239,0.75);background:rgba(8,11,16,0.72);padding:12px 20px;text-align:center;min-width:138px;}}
.cbox strong{{display:block;font-family:'Round 8 Four',sans-serif;font-size:38px;line-height:0.95;color:#FFF9EF;}}
.cbox span{{display:block;font-size:15px;font-weight:800;letter-spacing:0.14em;color:#E8B84F;text-transform:uppercase;margin-top:4px;}}
.stage{{position:relative;flex:1;display:grid;grid-template-columns:1fr 1fr;align-items:end;margin:0 -24px;z-index:3;}}
.fcol{{height:100%;display:flex;align-items:flex-end;justify-content:center;overflow:hidden;}}
.fcol img{{max-height:100%;max-width:112%;object-fit:contain;filter:contrast(1.08) saturate(1.05) drop-shadow(0 18px 34px rgba(0,0,0,0.9));}}
.ph{{width:82%;height:78%;border:2px dashed rgba(255,249,239,0.3);border-radius:18px;background:rgba(255,249,239,0.04);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;margin-bottom:40px;}}
.ph span{{font-size:14px;font-weight:800;letter-spacing:0.18em;color:#D81920;}}
.ph strong{{font-size:22px;color:#FFF9EF;}}
.banner{{position:relative;z-index:8;margin-top:-72px;text-align:center;background:linear-gradient(180deg,rgba(6,8,11,0) 0%,rgba(6,8,11,0.94) 36%,#06080B 100%);padding:36px 20px 18px;}}
.event-title{{font-family:'Round 8 Four',sans-serif;font-weight:400;font-size:126px;line-height:0.86;text-transform:uppercase;color:#FFF9EF;text-shadow:0 8px 30px rgba(0,0,0,0.9);}}
.sub-bar{{display:inline-block;margin-top:12px;background:#FFF9EF;color:#111820;font-size:20px;font-weight:900;letter-spacing:0.12em;text-transform:uppercase;padding:9px 26px;}}
.footer{{text-align:center;z-index:8;padding-top:14px;font-size:18px;font-weight:700;letter-spacing:0.14em;color:#CFD6DC;text-transform:uppercase;}}
.footer .gold{{color:#E8B84F;margin-top:4px;font-size:16px;}}
</style></head>
<body>
<div id="root" data-composition-id="ppv-card" data-duration="5" data-fps="30" data-width="{w}" data-height="{h}">
  {lion_bg}
  <div>
    <div class="top-brands">{brand_top}</div>
    <div class="fighters-head">
      <div class="fname">{cfg.get('fighter_a_name', 'BLUE CORNER')}</div>
      <div class="vs-pill">VS</div>
      <div class="fname">{cfg.get('fighter_b_name', 'RED CORNER')}</div>
    </div>
  </div>
  <div class="corner-boxes">
    <div class="cbox"><strong>{cfg.get('date_top', 'DATE')}</strong><span>{cfg.get('date_sub', 'TBA')}</span></div>
    <div class="cbox"><strong>{cfg.get('time_top', 'TIME')}</strong><span>{cfg.get('time_sub', 'PST')}</span></div>
  </div>
  <div class="stage">
    <div class="fcol" id="fa">{fa_html}</div>
    <div class="fcol" id="fb">{fb_html}</div>
  </div>
  <div class="banner" id="banner">
    <div class="event-title">{cfg.get('event_title', 'FIGHT NIGHT')}</div>
    <div class="sub-bar">{cfg.get('subtitle', 'PACIFIC NORTHWEST BOXING SHOWCASE')}</div>
  </div>
  <div class="footer" id="footer">
    <div>{cfg.get('venue', 'BURLINGTON, WA · VENUE TBA')}</div>
    <div class="gold">{cfg.get('url', 'FUTURECHAMPSGYM.ORG')}</div>
  </div>
</div>
{gsap_script}
</body></html>"""


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("config", help="Path to fight_card.json")
    p.add_argument("--out-dir", default="./out")
    a = p.parse_args()
    os.makedirs(a.out_dir, exist_ok=True)
    cfg = json.load(open(a.config, encoding="utf-8"))

    poster_html = build_html(cfg, animated=False)
    promo_html = build_html(cfg, animated=True)
    open(os.path.join(a.out_dir, "ppv_poster.html"), "w", encoding="utf-8").write(poster_html)
    open(os.path.join(a.out_dir, "ppv_promo.html"), "w", encoding="utf-8").write(promo_html)

    poster_png = os.path.join(a.out_dir, "ppv_poster_1080x1350.png")
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--disable-dev-shm-usage", "--no-sandbox", "--disable-gpu"])
        pg = b.new_page(viewport={"width": 1080, "height": 1350}, device_scale_factor=1)
        pg.set_content(poster_html, wait_until="load")
        pg.evaluate("() => document.fonts.ready")
        pg.screenshot(path=poster_png)
        b.close()
    print("Rendered:", poster_png, "and ppv_promo.html")


if __name__ == "__main__":
    main()
