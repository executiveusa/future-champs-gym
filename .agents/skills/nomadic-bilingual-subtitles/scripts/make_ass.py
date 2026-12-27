#!/usr/bin/env python3
"""cues.json -> .ass in the locked NOMADIC dual-subtitle style (standard library only)."""
import argparse
import json

GOLD = "&H004FB8E8"   # #E8B84F, ASS order is BGR
WHITE = "&H00FFFFFF"


def stamp(t):
    cs = round(t * 100)
    h, cs = divmod(cs, 360000)
    m, cs = divmod(cs, 6000)
    s, cs = divmod(cs, 100)
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def clean(text):
    return " ".join(text.split()).replace("{", "(").replace("}", ")")


def build(cues, width=720):
    k = width / 720
    n = lambda v: round(v * k, 1)
    fmt = ("Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,"
           "Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,"
           "Alignment,MarginL,MarginR,MarginV,Encoding")

    def style(name, size, color, bold, outline, align):
        return (f"Style: {name},Geist,{n(size)},{color},&H000000FF,&H00000000,&H00000000,{bold},0,0,0,"
                f"100,100,0,0,1,{n(outline)},0,{align},{round(50 * k)},{round(50 * k)},0,1")

    lines = ["[Script Info]", "ScriptType: v4.00+", f"PlayResX: {width}", f"PlayResY: {round(1280 * k)}",
             "WrapStyle: 0", "ScaledBorderAndShadow: yes", "", "[V4+ Styles]", fmt,
             style("EN", 56, WHITE, 1, 3, 2), style("ES", 46, GOLD, 1, 2.5, 8), "", "[Events]",
             "Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text"]
    warnings, last_end = [], 0.0
    for i, c in enumerate(cues, 1):
        start, end, en, es = float(c["start"]), float(c["end"]), clean(c["en"]), clean(c["es"])
        if not en or not es:
            raise SystemExit(f"cue {i}: both en and es are required")
        if end <= start or start < last_end - 0.001:
            raise SystemExit(f"cue {i}: bad or overlapping times")
        last_end = end
        if len(en) > 30:
            warnings.append(f"cue {i}: English is {len(en)} characters, split it (target 27)")
        if len(es) > 34:
            warnings.append(f"cue {i}: Spanish is {len(es)} characters, it may wrap")
        for name, y, text in (("EN", 1010, en), ("ES", 1030, es)):
            lines.append(f"Dialogue: 0,{stamp(start)},{stamp(end)},{name},,0,0,0,,"
                         f"{{\\pos({width // 2},{round(y * k)})}}{text}")
    return "\n".join(lines) + "\n", warnings


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("cues")
    p.add_argument("out")
    p.add_argument("--width", type=int, default=720, help="video width, frame is 9:16")
    a = p.parse_args()
    with open(a.cues, encoding="utf-8") as f:
        ass, warnings = build(json.load(f), a.width)
    with open(a.out, "w", encoding="utf-8") as f:
        f.write(ass)
    print("\n".join(warnings + [f"wrote {a.out}"]))


if __name__ == "__main__":
    main()
