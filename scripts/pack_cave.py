"""
Turns the renders from make_cave.py into static/cave/*.webp.

    uv run --with pillow scripts/pack_cave.py <render folder>
"""

import sys
from pathlib import Path

from PIL import Image

renders = Path(sys.argv[1])
out = Path(__file__).parent.parent / "static" / "cave"
out.mkdir(exist_ok=True)


def save(picture, name, quality=80):
    target = out / f"{name}.webp"
    picture.save(target, quality=quality, method=6)
    print(target.name, picture.size, target.stat().st_size // 1024, "KB")


for view in ("wide", "tall"):
    for layer in ("day", "left", "right"):
        file = renders / f"{view}-{layer}.png"
        if file.exists():
            save(Image.open(file).convert("RGB"), f"{view}-{layer}")

if (renders / "room.png").exists():
    save(Image.open(renders / "room.png").convert("RGB"), "room", 82)

if not (renders / "side-side.png").exists():
    sys.exit()

# The side wall repeats down the page, so its last part fades into its first
side = Image.open(renders / "side-side.png").convert("RGB")
overlap = side.height * 3 // 23
height = side.height - overlap
fade = Image.linear_gradient("L").resize((side.width, overlap))
top = Image.composite(
    side.crop((0, 0, side.width, overlap)), side.crop((0, height, side.width, side.height)), fade
)
side = side.crop((0, 0, side.width, height))
side.paste(top, (0, 0))
save(side, "side", 72)
