import sys, math, re, json, os
sys.path.insert(0, '.')
from glyphs import shape, move, bbox, line, normalise

OUT = sys.argv[1]  # project root
ROAST, IVORY, BRASS, HONEY = "#1B140F", "#FBF8F2", "#C29A5F", "#E8C48A"
# Brand faces (variable fonts from google/fonts, OFL)
SERIF, SERIF_V = "Fraunces.ttf", "opsz=144,wght=600,SOFT=50,WONK=0"
SANS, SANS_V = "LibreFranklin.ttf", "wght=700"

def affine(d, a, b, c, dd, e, f):
    out, toks = [], re.findall(r'[MLCZ]|-?[\d.]+', d); buf = []
    for t in toks:
        if t in "MLCZ":
            out.append(t)
        else:
            buf.append(float(t))
            if len(buf) == 2:
                x, y = buf; buf = []
                out += [f"{a*x+c*y+e:.2f}", f"{b*x+dd*y+f:.2f}"]
    return " ".join(out)

# 1. wordmark
wm, _ = line(SERIF, "Matre Munch", 200, -0.01, SERIF_V)
wm, (ww, wh) = normalise(wm)

# 2. descriptor for the lockup
ds, _ = line(SANS, "INDIAN SNACKS", 200, 0.30, SANS_V)
ds, (dw, dh) = normalise(ds)
# scale descriptor to 62% of wordmark width
s = (ww * 0.62) / dw
ds = affine(ds, s, 0, 0, s, 0, 0); dw, dh = dw * s, dh * s
gap1, rule_h, gap2 = 34, 0, 30
LW = ww; ruleY = wh + gap1; dy = ruleY + gap2
ds = affine(ds, 1, 0, 0, 1, (LW - dw) / 2, dy)
LH = dy + dh
diamond = lambda cx, cy, r: f"M{cx:.2f} {cy-r:.2f} L{cx+r:.2f} {cy:.2f} L{cx:.2f} {cy+r:.2f} L{cx-r:.2f} {cy:.2f}Z"
rule = f"M0 {ruleY-1.5:.2f} L{LW/2-22:.2f} {ruleY-1.5:.2f} L{LW/2-22:.2f} {ruleY+1.5:.2f} L0 {ruleY+1.5:.2f}Z M{LW/2+22:.2f} {ruleY-1.5:.2f} L{LW:.2f} {ruleY-1.5:.2f} L{LW:.2f} {ruleY+1.5:.2f} L{LW/2+22:.2f} {ruleY+1.5:.2f}Z " + diamond(LW/2, ruleY, 9)

# 3. seal
C, R_OUT, R_HAIR, R_TXT, R_IN = 120, 114, 106.5, 89, 74
def arc_text(text, size, track_em, r, bottom=False):
    gl, w = shape(SANS, text, size, SANS_V)
    xs = [x for _, x, _ in gl] + [w]
    tr = track_em * size
    items, pos = [], 0.0
    for i, (d, x, y) in enumerate(gl):
        adv = xs[i + 1] - x
        items.append((d, adv, pos + adv / 2)); pos += adv + tr
    L = pos - tr
    parts = []
    for d, adv, c in items:
        if not d.strip(): continue
        if not bottom:
            th = (c - L / 2) / r
            g = move(d, -adv / 2, -r)
        else:
            th = (L / 2 - c) / r
            g = move(d, -adv / 2, r)
        ca, sa = math.cos(th), math.sin(th)
        parts.append(affine(g, ca, sa, -sa, ca, C, C))
    return " ".join(parts)
CAP = 15.5 * 0.70
ring = " ".join([
    arc_text("MATRE MUNCH", 15.5, 0.42, R_TXT - CAP / 2),
    arc_text("INDIAN SNACKS", 15.5, 0.40, R_TXT + CAP / 2, bottom=True),
    diamond(C - R_TXT, C, 3.2), diamond(C + R_TXT, C, 3.2),
])
mm, _ = line(SERIF, "MM", 200, -0.04, SERIF_V)
mm, (mw, mh) = normalise(mm)
ms = 104 / mw
mm = affine(mm, ms, 0, 0, ms, C - 52, C - mh * ms / 2 - 2)
def circle(r, w):  # ring as a path with a hole (even-odd)
    o, i = r + w / 2, r - w / 2
    return (f"M{C-o:.2f} {C} A{o} {o} 0 1 0 {C+o:.2f} {C} A{o} {o} 0 1 0 {C-o:.2f} {C}Z "
            f"M{C-i:.2f} {C} A{i} {i} 0 1 1 {C+i:.2f} {C} A{i} {i} 0 1 1 {C-i:.2f} {C}Z")
rings = " ".join([circle(R_OUT, 3), circle(R_HAIR, 1.2), circle(R_IN, 1.6), circle(R_IN - 6, 0.8)])
dots = f"M{C-30} {C+37.4} L{C-8} {C+37.4} L{C-8} {C+38.6} L{C-30} {C+38.6}Z M{C+8} {C+37.4} L{C+30} {C+37.4} L{C+30} {C+38.6} L{C+8} {C+38.6}Z " + diamond(C, C + 38, 3.4)
# rings need even-odd (they are discs with holes); lettering must fill non-zero,
# because variable-font glyphs overlap their own contours
seal_rings = rings
seal_ink = f"{ring} {mm} {dots}"

def svg(vb, body, title):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{title}"><title>{title}</title>{body}</svg>\n'

brand = os.path.join(OUT, "public/brand"); os.makedirs(brand, exist_ok=True)
files = {
  "matre-munch-wordmark.svg": svg(f"0 0 {ww:.2f} {wh:.2f}", f'<path fill="{ROAST}" d="{wm}"/>', "Matre Munch"),
  "matre-munch-wordmark-ivory.svg": svg(f"0 0 {ww:.2f} {wh:.2f}", f'<path fill="{IVORY}" d="{wm}"/>', "Matre Munch"),
  "matre-munch-lockup.svg": svg(f"0 0 {LW:.2f} {LH:.2f}", f'<path fill="{ROAST}" d="{wm}"/><path fill="{BRASS}" d="{rule}"/><path fill="{ROAST}" d="{ds}"/>', "Matre Munch, Indian snacks"),
  "matre-munch-lockup-ivory.svg": svg(f"0 0 {LW:.2f} {LH:.2f}", f'<path fill="{IVORY}" d="{wm}"/><path fill="{BRASS}" d="{rule}"/><path fill="{HONEY}" d="{ds}"/>', "Matre Munch, Indian snacks"),
  "matre-munch-seal.svg": svg("0 0 240 240", f'<circle cx="120" cy="120" r="120" fill="{ROAST}"/><path fill="{BRASS}" fill-rule="evenodd" d="{seal_rings}"/><path fill="{BRASS}" d="{seal_ink}"/>', "Matre Munch seal"),
  "matre-munch-seal-line.svg": svg("0 0 240 240", f'<path fill="{ROAST}" fill-rule="evenodd" d="{seal_rings}"/><path fill="{ROAST}" d="{seal_ink}"/>', "Matre Munch seal"),
}
for n, c in files.items():
    open(os.path.join(brand, n), "w").write(c)

# favicon: roast disc, brass MM, one ring
fmm, _ = line(SERIF, "MM", 200, -0.04, SERIF_V); fmm, (fw, fh) = normalise(fmm)
fs = 40 / fw; fmm = affine(fmm, fs, 0, 0, fs, 32 - 20, 32 - fh * fs / 2 - 1)
icon = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="{ROAST}"/><circle cx="32" cy="32" r="27.5" fill="none" stroke="{BRASS}" stroke-width="1.6"/><path fill="{BRASS}" d="{fmm}"/></svg>\n'
open(os.path.join(OUT, "src/app/icon.svg"), "w").write(icon)

ts = f'''/* Generated from Fraunces and Libre Franklin outlines by the brand logo script. Do not edit by hand. */
export const wordmark = {{ viewBox: "0 0 {ww:.2f} {wh:.2f}", d: "{wm}" }};
export const lockup = {{ viewBox: "0 0 {LW:.2f} {LH:.2f}", word: "{wm}", rule: "{rule}", descriptor: "{ds}" }};
export const seal = {{ viewBox: "0 0 240 240", rings: "{seal_rings}", d: "{seal_ink}" }};
'''
open(os.path.join(OUT, "src/components/logo-paths.ts"), "w").write(ts)
print("wordmark", round(ww), round(wh), "lockup", round(LW), round(LH), "sizes:", {n: len(c) for n, c in files.items()})
