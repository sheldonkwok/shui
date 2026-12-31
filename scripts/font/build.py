"""Builds public/shui.woff from glyphs.txt.

Each line of glyphs.txt is a character, the height of its top row above the
baseline in pixels, and its rows split by "/". One font pixel is 1/10 em, so
text is only sharp at multiples of 10px. Accented letters are composed here.

    pip install fonttools && python3 scripts/font/build.py
"""

import unicodedata
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

HERE = Path(__file__).parent
OUT = HERE.parent.parent / "public" / "shui.woff"
UNIT = 100
EM = 10
ASCENT = 9
DESCENT = 3

ABOVE = {
    "\u0300": ["#", ".#"],
    "\u0301": [".#", "#"],
    "\u0302": [".#", "#.#"],
    "\u0303": [".#.#", "#.#"],
    "\u0304": ["###"],
    "\u0306": ["#.#", ".#"],
    "\u0307": ["#"],
    "\u0308": ["#.#"],
    "\u030a": [".#", "#.#", ".#"],
    "\u030b": [".#.#", "#.#"],
    "\u030c": ["#.#", ".#"],
}
BELOW = {
    "\u0326": [".#", "#"],
    "\u0327": [".#", "##"],
    "\u0328": ["#", ".##"],
}


def pixels(rows, top, left=0):
    return {(left + x, top - 1 - y) for y, row in enumerate(rows) for x, c in enumerate(row) if c == "#"}


def width(rows):
    return max(len(row) for row in rows)


def squash(rows):
    for i in range(1, len(rows)):
        if rows[i] == rows[i - 1]:
            return rows[:i] + rows[i + 1 :]
    return rows[:2] + rows[3:]


def load():
    glyphs = {}
    for line in (HERE / "glyphs.txt").read_text(encoding="utf-8").splitlines():
        char, top, rows = line.split(" ")
        glyphs[char] = (rows.split("/"), int(top))
    return glyphs


def compose(glyphs):
    out = {char: pixels(rows, top) for char, (rows, top) in glyphs.items()}
    for code in [*range(0xC0, 0x180), *range(0x218, 0x21C)]:
        char = chr(code)
        parts = unicodedata.normalize("NFD", char)
        if char in glyphs or len(parts) != 2 or parts[0] not in glyphs:
            continue
        base, mark = parts
        above = mark in ABOVE
        if not above and mark not in BELOW:
            continue
        rows, top = glyphs["ı" if above and base == "i" else base]
        if above and base == "j":
            rows, top = rows[2:], top - 2
        if above and top == 7 and base.isupper():
            rows, top = squash(rows), 6
        shape = ABOVE[mark] if above else BELOW[mark]
        shift = (width(rows) - width(shape)) // 2
        letter, accent = max(0, -shift), max(0, shift)
        if above and base in "dlthkb":
            letter, accent = 0, width(rows) + 1
            out[char] = pixels(rows, top) | pixels([".#", "#"], 7, accent - 1)
            continue
        bottom = min(top + 1 + len(shape), ASCENT) if above else 0
        out[char] = pixels(rows, top, letter) | pixels(shape, bottom, accent)
    return out


def outline(px):
    edges = {}
    for x, y in px:
        for start, end, neighbour in (
            ((x, y), (x, y + 1), (x - 1, y)),
            ((x, y + 1), (x + 1, y + 1), (x, y + 1)),
            ((x + 1, y + 1), (x + 1, y), (x + 1, y)),
            ((x + 1, y), (x, y), (x, y - 1)),
        ):
            if neighbour not in px:
                edges.setdefault(start, []).append(end)
    while edges:
        first = point = next(iter(edges))
        path, heading = [], None
        while True:
            ends = edges[point]
            if len(ends) > 1 and heading:
                ends.sort(key=lambda e: (e[0] - point[0]) * heading[1] - (e[1] - point[1]) * heading[0])
            end = ends.pop(0)
            if not ends:
                del edges[point]
            direction = (end[0] - point[0], end[1] - point[1])
            if direction != heading:
                path.append(point)
            heading, point = direction, end
            if point == first:
                break
        yield path


def build():
    empty = TTGlyphPen(None).glyph()
    outlines = {".notdef": empty, "space": empty}
    metrics = {".notdef": (5 * UNIT, 0), "space": (3 * UNIT, 0)}
    cmap = {0x20: "space", 0xA0: "space"}
    for char, px in compose(load()).items():
        pen = TTGlyphPen(None)
        for path in outline(px):
            pen.moveTo((path[0][0] * UNIT, path[0][1] * UNIT))
            for x, y in path[1:]:
                pen.lineTo((x * UNIT, y * UNIT))
            pen.closePath()
        name = f"u{ord(char):04X}"
        xs = [x for x, _ in px]
        outlines[name] = pen.glyph()
        metrics[name] = ((max(xs) + 2) * UNIT, min(xs) * UNIT)
        cmap[ord(char)] = name

    font = FontBuilder(EM * UNIT, isTTF=True)
    font.setupGlyphOrder(list(outlines))
    font.setupCharacterMap(cmap)
    font.setupGlyf(outlines)
    font.setupHorizontalMetrics(metrics)
    font.setupHorizontalHeader(ascent=ASCENT * UNIT, descent=-DESCENT * UNIT)
    font.setupNameTable({"familyName": "Shui", "styleName": "Regular"})
    font.setupOS2(
        sTypoAscender=ASCENT * UNIT, sTypoDescender=-DESCENT * UNIT, usWinAscent=ASCENT * UNIT, usWinDescent=DESCENT * UNIT
    )
    font.setupPost()
    font.font.flavor = "woff"
    font.save(OUT)


build()
