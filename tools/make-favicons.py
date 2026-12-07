#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从 2000x2000 品牌原图生成全套 favicon（VVeChat）。

   产出（frontend/assets/）：
     favicon.ico            16/32/48 三合一（IE / 旧 Edge / Windows 标签页）
     favicon-16x16.png      标签页小图标（透明底）
     favicon-32x32.png      标签页标准尺寸（透明底）
     favicon-48x48.png      高分屏标签页
     apple-touch-icon.png   180x180 iOS 主屏图标（不透明白底）

   用法：python3 tools/make-favicons.py <原图路径>
   原图默认取 /workspace/.mavis/tool-results/... 下的 2000x2000 品牌图。
   换了原图就重跑一次，frontend/index.html 里的 ?v= 版本号也要跟着 bump
   （静态资源是 immutable 长缓存，不 bump 浏览器拿不到新图标）。
"""
import io
import os
import struct
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
FRONTEND = os.path.join(os.path.dirname(HERE), 'frontend')
OUT = os.path.join(FRONTEND, 'assets')
# 根目录也放一份：Safari / 微信 / App WebView 会直接请求 /favicon.ico，
# 只放 assets/ 下的话这个请求 404，浏览器就沿用缓存里的旧图标。
ROOT_OUT = FRONTEND
DEFAULT_SRC = ('/workspace/.mavis/tool-results/458477085836412/'
               '4d385b4834d3c8102d1d068a-a41c2ac372a4750ff6a1fc7e3893c6af5a529c1736de354a4e3de8b30baac8a8.png')

SRC = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_SRC
if not os.path.exists(SRC):
    sys.exit('找不到原图: ' + SRC)
os.makedirs(OUT, exist_ok=True)


def cutout(src):
    """色度键抠掉白底（含底部那两块浅米色杂块），并去白边。"""
    obs = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
    mx = obs.max(axis=2)
    mn = obs.min(axis=2)
    chroma = mx - mn
    C0, C1 = 10.0, 46.0
    a = np.clip((chroma - C0) / (C1 - C0), 0.0, 1.0)
    a = np.where((chroma < C0) & (mx > 225), 0.0, a)
    a = np.where((chroma > C1) & (mx > 40), 1.0, a)
    den = np.maximum(a, 1e-3)[..., None]
    col = (obs - 255.0 * (1.0 - a[..., None])) / den
    col = np.where(a[..., None] > 0.97, obs, col)
    col = np.clip(col, 0, 255)
    rgba = np.dstack([col, a * 255]).astype(np.uint8)
    ys, xs = np.nonzero(rgba[..., 3] > 40)
    return Image.fromarray(rgba, 'RGBA').crop(
        (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))


def fit(img, size, pad, bg=None):
    """等比缩放居中放进 size 方形画布；bg=None → 透明底。"""
    inner = size * (1 - pad * 2)
    w, h = img.size
    s = inner / max(w, h)
    r = img.resize((max(1, int(round(w * s))), max(1, int(round(h * s)))), Image.LANCZOS)
    c = Image.new('RGBA', (size, size), bg if bg else (0, 0, 0, 0))
    c.paste(r, ((size - r.size[0]) // 2, (size - r.size[1]) // 2), r)
    return c


def write_ico(path, frames):
    """手工拼 ICO 容器 —— PIL 的 ICO 保存只写第一帧，多尺寸得自己拼。"""
    blobs = []
    for s, im in frames:
        buf = io.BytesIO()
        im.save(buf, format='PNG')
        blobs.append((s, buf.getvalue()))
    out = io.BytesIO()
    out.write(struct.pack('<HHH', 0, 1, len(blobs)))
    offset = 6 + 16 * len(blobs)
    for s, data in blobs:
        out.write(struct.pack('<BBBBHHII',
                            s if s < 256 else 0, s if s < 256 else 0,
                            0, 0, 1, 32, len(data), offset))
        offset += len(data)
    for s, data in blobs:
        out.write(data)
    open(path, 'wb').write(out.getvalue())


logo = cutout(SRC)
print('logo', logo.size)

# 小尺寸贴边更满（16px 下留白会把 M 糊掉），大尺寸留呼吸位
for size, name, pad in [(16, 'favicon-16x16.png', 0.02),
                         (32, 'favicon-32x32.png', 0.04),
                         (48, 'favicon-48x48.png', 0.05)]:
    fit(logo, size, pad).save(os.path.join(OUT, name), optimize=True)

# iOS 主屏图标必须不透明（透明会被合成成黑底）
fit(logo, 180, 0.08, (255, 255, 255, 255)).save(
    os.path.join(OUT, 'apple-touch-icon.png'), optimize=True)

write_ico(os.path.join(OUT, 'favicon.ico'),
          [(s, fit(logo, s, pad)) for s, pad in ((16, 0.02), (32, 0.04), (48, 0.05))])

# 根目录副本：/favicon.ico、/favicon-32x32.png 等直接可取
import shutil
for f in ('favicon.ico', 'favicon-16x16.png', 'favicon-32x32.png',
          'favicon-48x48.png', 'apple-touch-icon.png'):
    shutil.copyfile(os.path.join(OUT, f), os.path.join(ROOT_OUT, f))

for f in sorted(os.listdir(OUT)):
    if f.startswith(('favicon', 'apple-touch')):
        p = os.path.join(OUT, f)
        print('%-24s %6d B' % (f, os.path.getsize(p)))