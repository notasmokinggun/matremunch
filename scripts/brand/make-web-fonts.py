"""Trim the brand fonts for the web: python make-web-fonts.py <Fraunces.ttf> <Fraunces-Italic.ttf> <LibreFranklin.ttf> <out dir>

Needs fonttools and brotli (pip install fonttools brotli). The italic source is
Fraunces-Italic[SOFT,WONK,opsz,wght].ttf from github.com/google/fonts (ofl/fraunces).
Output goes to src/app/fonts. Re-run it after adding characters the site needs."""
import sys, os
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

src_roman, src_italic, src_text, out = sys.argv[1:5]
os.makedirs(out, exist_ok=True)
# Basic Latin, Latin-1, curly quotes, dashes, ellipsis, bullets, middle dot, rupee
UNI = "U+0020-007E,U+00A0-00FF,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,U+2032-2033,U+20B9,U+2212,U+00D7"

def build(src, axes, name):
    f = TTFont(src)
    print(name, "axes:", [(a.axisTag, a.minValue, a.defaultValue, a.maxValue) for a in f["fvar"].axes], "has rupee:", 0x20B9 in f.getBestCmap())
    opts = subset.Options()
    opts.layout_features = ["kern", "liga", "calt", "lnum", "tnum", "case", "ccmp", "locl", "mark", "mkmk"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    opts.hinting = False
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=subset.parse_unicodes(UNI))
    sub.subset(f)
    f = instancer.instantiateVariableFont(f, axes)
    path = os.path.join(out, name)
    f.flavor = "woff2"
    f.save(path)
    print(" ->", path, os.path.getsize(path))

# the display face: semibold, half soft, never wonky; optical size kept for the big and small sizes
build(src_roman, {"wght": 600, "SOFT": 50, "WONK": 0, "opsz": (18, 72)}, "fraunces-600-soft.woff2")
build(src_italic, {"wght": 600, "SOFT": 50, "WONK": 0, "opsz": (18, 72)}, "fraunces-600-soft-italic.woff2")
# the text face: regular to semibold
build(src_text, {"wght": (400, 600)}, "libre-franklin.woff2")
