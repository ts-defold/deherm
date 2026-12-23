#!/usr/bin/env python3
"""Render the existing déherm brand and real editor capture into 1200×630 share cards.
Requires Pillow and a font directory containing HelveticaNeue.ttc (macOS default),
or DEHERM_CARD_FONT pointing to a compatible sans-serif font. No API calls.
"""
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'docs/assets/brand'
FACE = os.environ.get('DEHERM_CARD_FONT', '/System/Library/Fonts/HelveticaNeue.ttc')
W, H = 1200, 630
INK, MUTED = '#eeeae1', '#b1b5bf'
PRISM = ['#804c32', '#f67e22', '#f3e0ac', '#684eb2', '#2cace4']


def font(size, bold=False):
    return ImageFont.truetype(FACE, size, index=1 if bold and FACE.endswith('.ttc') else 0)


def base():
    image = Image.new('RGB', (W, H))
    draw = ImageDraw.Draw(image)
    for y in range(H):
        p = y / H
        draw.line((0, y, W, y), fill=tuple(round(a+(b-a)*p) for a,b in zip((44,47,53),(16,19,24))))
    for i, color in enumerate(PRISM):
        draw.rectangle((0, H-30+i*6, W, H-25+i*6), fill=color)
    return image


def wordmark(image, width, xy):
    logo = Image.open(OUT / 'deherm-wordmark-basalt-heart.png').convert('RGBA')
    logo.thumbnail((width, 300), Image.Resampling.LANCZOS)
    image.paste(logo, xy, logo)


image = base()
wordmark(image, 900, (60, 65))
draw = ImageDraw.Draw(image)
draw.text((64, 338), 'TypeScript for Defold.', font=font(72, True), fill=INK)
draw.text((68, 437), 'JavaScript ecosystem. Native + HTML5.', font=font(31), fill=MUTED)
draw.text((68, 544), 'ts-defold.dev/deherm', font=font(23), fill='#f1c66b')
image.save(OUT / 'deherm-social.png', optimize=True)

image = base()
wordmark(image, 580, (55, 52))
draw = ImageDraw.Draw(image)
for i, line in enumerate(['Code.', 'Inspect.', 'Reload.']):
    draw.text((65, 240+i*91), line, font=font(88, True), fill=INK)
draw.text((69, 550), 'The developer preview', font=font(25), fill=MUTED)
shot = Image.open(ROOT / 'docs/assets/media/deherm-vscode-inline-values.png').convert('RGB')
shot = shot.crop((80, 350, 1450, 1660)).resize((440, 421), Image.Resampling.LANCZOS)
image.paste(shot, (700, 100))
draw.rounded_rectangle((699,99,1140,522), radius=8, outline='#626776', width=2)
draw.text((701, 545), 'Autocomplete · Debugging · HMR', font=font(22), fill='#f1c66b')
image.save(OUT / 'deherm-developer-first-social.png', optimize=True)
