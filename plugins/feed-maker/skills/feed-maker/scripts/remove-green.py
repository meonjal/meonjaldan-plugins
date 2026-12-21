"""초록 배경(#00FF00) 이미지를 투명 PNG로 바꾼다. Pillow, numpy 필요.

사용법: python3 remove-green.py <레포 경로> <이름> ...
<레포>/.feed-maker/characters/source/<이름>.jpg|png → <레포>/.feed-maker/characters/<이름>.png
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

if len(sys.argv) < 3:
    sys.exit(__doc__)
base = Path(sys.argv[1]) / ".feed-maker" / "characters"
for name in sys.argv[2:]:
    src = next((p for e in ("jpg", "jpeg", "png") if (p := base / "source" / f"{name}.{e}").exists()), None)
    if src is None:
        sys.exit(f"원본이 없어요: {base / 'source' / name}.jpg")
    a = np.asarray(Image.open(src).convert("RGB")).astype(float)
    excess = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    if np.median(excess[:8]) < 150:
        sys.exit(f"{src}: 배경이 초록색(#00FF00)이 아니에요")
    alpha = 1 - np.clip((excess - 12) / (150 - 12), 0, 1)
    # 가장자리에 섞인 초록을 빼고 원래 색을 복원한다.
    solid = np.maximum(alpha, 0.05)[..., None]
    c = np.clip((a - (1 - alpha[..., None]) * np.array([0, 254, 0.0])) / solid, 0, 255)
    c[..., 1] = np.minimum(c[..., 1], np.maximum(c[..., 0], c[..., 2]) + 2)
    alpha[alpha < 0.06] = 0
    img = Image.fromarray(np.dstack([c, alpha * 255]).astype("uint8"), "RGBA")
    img = img.crop(img.getchannel("A").point(lambda v: 255 if v > 60 else 0).getbbox())
    img.save(base / f"{name}.png")
    print(f"{name}.png {img.size[0]}x{img.size[1]}")
