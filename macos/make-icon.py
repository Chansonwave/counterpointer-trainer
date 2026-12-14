#!/usr/bin/env python3
"""Erzeugt das App-Icon (1024px) für den Counterpointer-Klon."""
from PIL import Image, ImageDraw
import math

S = 1024
img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)

# Hintergrund: abgerundetes Quadrat mit Verlauf
radius = int(S * 0.225)
grad = Image.new("RGB", (S, S))
gd = ImageDraw.Draw(grad)
top = (38, 42, 58)
bot = (16, 18, 26)
for y in range(S):
    t = y / (S - 1)
    gd.line([(0, y), (S, y)], fill=tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)))
mask = Image.new("L", (S, S), 0)
md = ImageDraw.Draw(mask)
md.rounded_rectangle([0, 0, S - 1, S - 1], radius=radius, fill=255)
img.paste(grad, (0, 0), mask)

# sanfter Glanz oben
gloss = Image.new("L", (S, S), 0)
gl = ImageDraw.Draw(gloss)
gl.ellipse([int(-S * 0.3), int(-S * 0.75), int(S * 1.3), int(S * 0.45)], fill=48)
img.paste(Image.new("RGB", (S, S), (90, 100, 130)), (0, 0), Image.composite(gloss, Image.new("L", (S, S), 0), mask))

# Notensystem: 5 Linien
line_color = (236, 231, 218, 235)
x0, x1 = int(S * 0.20), int(S * 0.80)
space = int(S * 0.062)
top_line = int(S * 0.44)
for i in range(5):
    y = top_line + i * space
    d.line([(x0, y), (x1, y)], fill=line_color, width=int(S * 0.012))

# Ambertöne als Akzent
amber = (226, 178, 92, 255)
amber_light = (243, 205, 132, 255)

def note_head(cx, cy, rx, ry, color):
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=color)

def stem(cx, cy, height, up=True, color=amber):
    w = int(S * 0.014)
    if up:
        d.rectangle([cx + int(rx_default * 0.86), cy - height, cx + int(rx_default * 0.86) + w, cy], fill=color)
    else:
        d.rectangle([cx - int(rx_default * 0.86) - w, cy, cx - int(rx_default * 0.86), cy + height], fill=color)

rx_default = S * 0.052
ry = S * 0.038

# Note 1: auf mittlerer Linie (Cantus) — hell
note_head(int(S * 0.365), top_line + 2 * space, rx_default, ry, line_color)
d.rectangle([int(S * 0.365 + rx_default * 0.8), top_line + 2 * space - int(S * 0.30),
             int(S * 0.365 + rx_default * 0.8 + S * 0.014), top_line + 2 * space], fill=line_color)

# Note 2: höher, amber
note_head(int(S * 0.635), top_line - 1 * space, rx_default, ry, amber)
d.rectangle([int(S * 0.635 + rx_default * 0.8), top_line - 1 * space - int(S * 0.34),
             int(S * 0.635 + rx_default * 0.8 + S * 0.014), top_line - 1 * space], fill=amber)

# kleine Terz-Verbindung als Bogen
d.arc([int(S * 0.34), int(S * 0.30), int(S * 0.68), int(S * 0.52)], start=200, end=340, fill=amber_light, width=int(S * 0.011))

# Halbmond-Akzent unten
d.ellipse([int(S * 0.44), int(S * 0.70), int(S * 0.56), int(S * 0.80)], outline=amber_light, width=int(S * 0.010))

import os
import sys

target = sys.argv[1] if len(sys.argv) > 1 else "build/icon-1024.png"
os.makedirs(os.path.dirname(target) or ".", exist_ok=True)
img.save(target)
print("Icon geschrieben:", target)
