"""Finishing of rendered frames: python3 tools/video/post.py <scene.json> <dir> <from> <to>
Reads <dir>/frames/raw_NNNN.png + mask_NNNN.png (cast alone on green) and <dir>/timeline.json, writes
<dir>/final/f_NNNN.png: depth of field (the cast sharp, the world blurred), warm grade, bloom, slow
bokeh, vignette, grain, and the dialogue box (name tag, words appearing with the voice). Needs numpy, Pillow.
Font: env VIDEO_FONT (a .ttf with Vietnamese), else DejaVu Sans Bold."""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
FONT_PATH = os.environ.get('VIDEO_FONT', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
FONT, NAME = ImageFont.truetype(FONT_PATH, 58), ImageFont.truetype(FONT_PATH, 44)
INK, CREAM, ORANGE, GOLD = (60, 44, 30), (255, 249, 232), (244, 150, 60), (233, 196, 106)
yy, xx = np.mgrid[0:H, 0:W]
VIGNETTE = (1 - 0.28 * np.clip(np.hypot((xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2)) - 0.55, 0, 1) ** 1.4)[..., None]
SUN = np.clip(1.15 - np.hypot(xx / W, yy / H * 0.8), 0, 1)[..., None]  # warm light from the upper left


def grade(im):
    a = np.asarray(im).astype(np.float32) / 255
    lum = a.mean(axis=2, keepdims=True)
    a = np.clip(lum + (a - lum) * 1.35, 0, 1)
    sun = np.array([1.0, 0.78, 0.48])
    soft = np.where(sun < 0.5, 2 * a * sun + a * a * (1 - 2 * sun), 2 * a * (1 - sun) + np.sqrt(a) * (2 * sun - 1))
    a = a * (1 - 0.45 * SUN) + soft * 0.45 * SUN
    a = np.clip((a * np.array([1.04, 1.0, 0.95]) - 0.5) * 1.1 + 0.5, 0, 1)
    return Image.fromarray((a * 255).astype(np.uint8))


def bloom(im, r=28, k=0.35):
    a = np.asarray(im).astype(np.float32) / 255
    bright = np.clip((a.mean(axis=2, keepdims=True) - 0.62) / 0.38, 0, 1) * a
    b = np.asarray(Image.fromarray((bright * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
    return Image.fromarray((np.clip(1 - (1 - a) * (1 - b * k * 2), 0, 1) * 255).astype(np.uint8))


def make_orbs(seed=3):
    rng = np.random.default_rng(seed)
    return [(rng.uniform(0, W), rng.uniform(250, 1050), rng.uniform(16, 44), rng.uniform(30, 75), rng.uniform(-1, 1)) for _ in range(9)]


def orbs(im, t, spots):
    layer = Image.new('RGBA', im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for ox, oy, r, a, v in spots:  # drift slowly: the same orbs every frame, no flicker
        px, py = ox + v * 40 * t, oy - 12 * t
        d.ellipse([px - r, py - r, px + r, py + r], fill=(255, 236, 190, int(a)))
    out = im.convert('RGBA')
    out.alpha_composite(layer.filter(ImageFilter.GaussianBlur(3)))
    return out.convert('RGB')


def wrap(words, width):
    lines, cur = [], ''
    for wd in words:
        test = (cur + ' ' + wd).strip()
        if FONT.getlength(test) > width and cur:
            lines.append(cur)
            cur = wd
        else:
            cur = test
    return lines + ([cur] if cur else [])


def dialogue(im, t, scene, syl):
    beats = scene['beats']
    # the latest beat with something to say (other characters' beats at the same time only listen)
    bi = max([i for i, b in enumerate(beats) if b['t0'] <= t and b.get('line')] or [0])
    b = beats[bi]
    words = b.get('line', '').split()
    if not words:
        return im
    shown = sum(1 for s in syl if s['beat'] == bi and s['t'] <= t)
    name = next((c.get('name', c['id']) for c in scene['cast'] if c['id'] == b['who']), b['who'])
    u = t - b['t0']
    k = 0.9 + 0.1 * min(1, u / 0.12)  # the box pops in with each line
    x0, y0, x1, y1 = 60, 1530, 1020, 1800
    cy = (y0 + y1) / 2
    bx0, bx1, by0, by1 = 540 - (540 - x0) * k, 540 + (x1 - 540) * k, cy - (cy - y0) * k, cy + (y1 - cy) * k
    layer = Image.new('RGBA', im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle([bx0 + 8, by0 + 12, bx1 + 8, by1 + 12], 60, fill=(0, 0, 0, 60))
    d.rounded_rectangle([bx0, by0, bx1, by1], 60, fill=CREAM + (245,), outline=GOLD + (255,), width=6)
    tw = NAME.getlength(name)
    tag = Image.new('RGBA', (int(tw) + 80, 90), (0, 0, 0, 0))
    td = ImageDraw.Draw(tag)
    td.rounded_rectangle([0, 0, tw + 70, 80], 40, fill=ORANGE + (255,))
    td.text((35, 14), name, font=NAME, fill=(255, 255, 255, 255))
    layer.alpha_composite(tag.rotate(4, expand=True, resample=Image.BICUBIC), (int(bx0 + 50), int(by0 - 50)))
    for i, ln in enumerate(wrap(words[:shown], x1 - x0 - 120)[:2]):
        d.text((x0 + 60, y0 + 60 + i * 78), ln, font=FONT, fill=INK + (255,))
    if shown == len(words) and int(u * 3) % 2 == 0:  # line finished: blinking arrow
        ax, ay = x1 - 80, y1 - 60
        d.polygon([(ax - 18, ay - 10), (ax + 18, ay - 10), (ax, ay + 12)], fill=ORANGE + (255,))
    out = im.convert('RGBA')
    out.alpha_composite(layer)
    return out.convert('RGB')


def finish(raw, mask, t, scene, syl, spots, rng):
    m = np.asarray(mask.convert('RGB')).astype(np.int16)
    green = (m[..., 1] > 180) & (m[..., 0] < 110) & (m[..., 2] < 110)
    alpha = Image.fromarray(((~green) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.5))
    bg = orbs(bloom(grade(raw.filter(ImageFilter.GaussianBlur(6)))), t, spots)
    fg = bloom(grade(raw), k=0.15)
    a = np.asarray(Image.composite(fg, bg, alpha)).astype(np.float32) / 255 * VIGNETTE
    a += rng.normal(0, 0.01, a.shape[:2])[..., None]
    img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    return dialogue(img, t, scene, syl) if scene.get('dialogueBox', True) else img


def main(scene_path, d, first, last):
    scene = json.load(open(scene_path, encoding='utf8'))
    syl = json.load(open(os.path.join(d, 'timeline.json')))['syl']
    fps, spots = scene.get('fps', 30), make_orbs()
    os.makedirs(os.path.join(d, 'final'), exist_ok=True)
    for f in range(int(first), int(last)):
        rng = np.random.default_rng(f)  # grain: different every frame, same on every run
        raw = Image.open(os.path.join(d, 'frames', f'raw_{f:04d}.png')).convert('RGB').resize((W, H))
        mask = Image.open(os.path.join(d, 'frames', f'mask_{f:04d}.png')).resize((W, H))
        finish(raw, mask, f / fps, scene, syl, spots, rng).save(os.path.join(d, 'final', f'f_{f:04d}.png'))


if __name__ == '__main__':
    main(*sys.argv[1:5])
