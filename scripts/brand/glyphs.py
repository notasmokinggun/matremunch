import re, subprocess, math, json, sys
import os
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts") + "/"

def shape(font, text, size, variations=None):
    cmd = ["hb-view", "--output-format=svg", f"--font-size={size}", "--margin=0", F + font, text]
    if variations: cmd.insert(1, f"--variations={variations}")
    svg = subprocess.run(cmd, capture_output=True, text=True, check=True).stdout
    defs = dict(re.findall(r'<g id="(glyph-[\d-]+)">\s*<path d="([^"]*)"', svg))
    uses = [(h, float(x), float(y)) for h, x, y in re.findall(r'<use xlink:href="#(glyph-[\d-]+)" x="([-\d.]+)" y="([-\d.]+)"', svg)]
    width = float(re.search(r'width="([\d.]+)"', svg).group(1))
    return [(defs.get(h, ""), x, y) for h, x, y in uses], width

def move(d, dx, dy, s=1.0):
    out, toks = [], re.findall(r'[MLCZ]|-?[\d.]+', d)
    i = 0; nums = []
    for t in toks:
        if t in "MLCZ": out.append(t); i = 0
        else:
            v = float(t) * s + (dx if i % 2 == 0 else dy); i += 1
            out.append(f"{v:.2f}".rstrip("0").rstrip("."))
    return " ".join(out).replace(" Z", "Z")

def bbox(d):
    nums = [float(n) for n in re.findall(r'-?[\d.]+', d)]
    xs, ys = nums[0::2], nums[1::2]
    return min(xs), min(ys), max(xs), max(ys)

def line(font, text, size, tracking=0.0, variations=None):
    """Flatten a line to one path with optional tracking (em fraction). Returns d, (x0,y0,x1,y1)."""
    gl, w = shape(font, text, size, variations)
    parts = []
    for i, (d, x, y) in enumerate(gl):
        if d.strip(): parts.append(move(d, x + i * tracking * size, y))
    d = " ".join(parts)
    return d, bbox(d)

def normalise(d, pad=0):
    x0, y0, x1, y1 = bbox(d)
    return move(d, -x0 + pad, -y0 + pad), (x1 - x0 + 2 * pad, y1 - y0 + 2 * pad)
