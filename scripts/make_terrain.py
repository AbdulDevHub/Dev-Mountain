# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "scipy", "numba", "scikit-image", "pillow"]
# ///
"""
Builds the mountain used by the homepage map and the "you are here" maps on reading pages.

    uv run scripts/make_terrain.py

Writes (all derived, never edit by hand):
    static/terrain/mountain.bin     gzipped planes: height high byte, height low byte, open sky, sunlight
    static/terrain/contours.svg     top-down contour lines, used as a CSS mask
    static/terrain/skyline.svg      ridges seen from the side, used as a CSS mask in the footer
    src/components/Mountain/trails.json   one trail per valley, as x, z points from the foot to the summit

Order of the trails = order of the valleys in sidebars-resources.ts.
"""

import gzip
import json
from pathlib import Path

import numpy as np
from numba import njit
from scipy.ndimage import gaussian_filter, map_coordinates
from skimage.graph import route_through_array
from skimage.measure import approximate_polygon, find_contours

ROOT = Path(__file__).resolve().parent.parent
N = 384
SEED = 11
# Compass bearing of each valley, in degrees. Uneven on purpose: real mountains are not symmetrical.
VALLEYS = [308, 20, 90, 163, 232]
HEIGHT = 0.62  # summit height, in the same unit as the ground (which runs from -1 to 1)

rng = np.random.default_rng(SEED)
axis = np.linspace(-1, 1, N)
X, Z = np.meshgrid(axis, axis)  # rows are z, columns are x


def noise(freq: float, seed: int) -> np.ndarray:
    """Smooth value noise in -1..1."""
    r = np.random.default_rng(seed)
    cells = int(np.ceil(freq * 2)) + 4
    grid = r.uniform(-1, 1, (cells, cells))
    coords = [(Z + 1) * freq + 1, (X + 1) * freq + 1]
    return map_coordinates(grid, coords, order=3, mode="reflect")


def ridged(freq: float, octaves: int, seed: int) -> np.ndarray:
    total, amp, weight = np.zeros_like(X), 1.0, 1.0
    for o in range(octaves):
        n = (1 - np.abs(noise(freq * 2**o, seed + o))) ** 2
        total += amp * n * weight
        weight = np.clip(n * 1.6, 0, 1)
        amp *= 0.5
    return total / 1.9


def smooth(a: float, b: float, v: np.ndarray) -> np.ndarray:
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def build() -> np.ndarray:
    warp = 0.07
    x = X + warp * noise(2.2, 90)
    z = Z + warp * noise(2.2, 91)
    r = np.hypot(x, z)
    theta = np.degrees(np.arctan2(x, z)) + 14 * noise(1.8, 92)

    # 0 on a valley floor, 1 on the ridge between two valleys
    bearings = np.sort(np.array(VALLEYS))
    gaps = np.full_like(X, 360.0)
    for b in bearings:
        gaps = np.minimum(gaps, np.abs((theta - b + 180) % 360 - 180))
    ridge = smooth(3, 34, gaps)

    dome = np.clip(1 - r / 1.02, 0, 1)
    peak = 0.55 * dome**2.6 + 0.45 * np.clip(1 - r / 0.5, 0, 1) ** 1.7
    carve = 0.2 + 0.8 * ridge
    near_top = smooth(0.32, 0.06, r)
    h = peak * (carve * (1 - near_top) + near_top)
    rock = ridged(2.7, 6, 7)
    h += (0.13 + 0.34 * ridge) * smooth(0, 0.35, dome) * rock * (1 - 0.6 * near_top)
    h += 0.05 * dome * ridged(7, 4, 40)
    return h / h.max() * HEIGHT


@njit(cache=False)
def erode(h: np.ndarray, starts: np.ndarray) -> np.ndarray:
    """Rain: each drop runs downhill, picks up soil on steep ground and drops it where it slows."""
    n = h.shape[0]
    for k in range(starts.shape[0]):
        px, pz = starts[k]
        dx = dz = 0.0
        speed, water, soil = 1.0, 1.0, 0.0
        for _ in range(60):
            ix, iz = int(px), int(pz)
            if ix < 1 or iz < 1 or ix >= n - 2 or iz >= n - 2:
                break
            u, v = px - ix, pz - iz
            a, b, c, d = h[iz, ix], h[iz, ix + 1], h[iz + 1, ix], h[iz + 1, ix + 1]
            gx = (b - a) * (1 - v) + (d - c) * v
            gz = (c - a) * (1 - u) + (d - b) * u
            here = a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v
            dx = dx * 0.08 - gx * 0.92
            dz = dz * 0.08 - gz * 0.92
            length = (dx * dx + dz * dz) ** 0.5
            if length < 1e-9:
                break
            dx, dz = dx / length, dz / length
            px, pz = px + dx, pz + dz
            jx, jz = int(px), int(pz)
            if jx < 1 or jz < 1 or jx >= n - 2 or jz >= n - 2:
                break
            p, q = px - jx, pz - jz
            there = (
                h[jz, jx] * (1 - p) * (1 - q)
                + h[jz, jx + 1] * p * (1 - q)
                + h[jz + 1, jx] * (1 - p) * q
                + h[jz + 1, jx + 1] * p * q
            )
            drop = there - here
            carry = max(-drop, 0.0002) * speed * water * 5.0
            if soil > carry or drop > 0:
                put = min(drop, soil) if drop > 0 else (soil - carry) * 0.06
                soil -= put
                h[iz, ix] += put * (1 - u) * (1 - v)
                h[iz, ix + 1] += put * u * (1 - v)
                h[iz + 1, ix] += put * (1 - u) * v
                h[iz + 1, ix + 1] += put * u * v
            else:
                take = min((carry - soil) * 0.28, -drop)
                soil += take
                # spread over a small brush so gullies are not one cell wide
                for oz in range(-1, 2):
                    for ox in range(-1, 2):
                        w = 0.25 if ox == 0 and oz == 0 else (0.125 if ox == 0 or oz == 0 else 0.0625)
                        h[iz + oz, ix + ox] -= take * w
            speed = max(speed * speed - drop * 30, 0.0) ** 0.5
            water *= 0.985
    return h


def sample(field: np.ndarray, x, z):
    return map_coordinates(
        field, [(np.asarray(z) + 1) / 2 * (N - 1), (np.asarray(x) + 1) / 2 * (N - 1)], order=1, mode="nearest"
    )


def horizon(h: np.ndarray, bearing: float, reach: float = 0.75, steps: int = 90) -> np.ndarray:
    """Steepest slope up to the skyline in one direction, for every cell."""
    dx, dz = np.sin(np.radians(bearing)), np.cos(np.radians(bearing))
    best = np.zeros_like(h)
    for s in np.linspace(0.006, 1, steps) ** 1.6 * reach:
        best = np.maximum(best, (sample(h, X + dx * s, Z + dz * s) - h) / s)
    return best


def trail(h: np.ndarray, bearing: float) -> list[list[float]]:
    """Cheapest walk from the valley mouth to the summit, where steep ground costs more."""
    gz, gx = np.gradient(gaussian_filter(h, 1.6), 2 / (N - 1))
    slope = np.hypot(gx, gz)
    cost = 0.35 + (slope * 1.5) ** 2 + 2.5 * h
    # keep each trail inside its own valley
    theta = np.degrees(np.arctan2(X, Z))
    off = np.abs((theta - bearing + 180) % 360 - 180)
    cost += 6 * smooth(20, 40, off) * smooth(0.1, 0.25, np.hypot(X, Z))

    def cell(x, z):
        return round((z + 1) / 2 * (N - 1)), round((x + 1) / 2 * (N - 1))

    top = np.unravel_index(np.argmax(h), h.shape)
    foot = cell(0.86 * np.sin(np.radians(bearing)), 0.86 * np.cos(np.radians(bearing)))
    path, _ = route_through_array(cost, foot, top, fully_connected=True, geometric=True)
    pts = np.array(path, float)
    pts = gaussian_filter(pts, (6, 0), mode="nearest")
    count = 241
    pts = even_spacing(pts, count)
    # hikers zigzag: swing side to side, wider where the ground is steep, straight at both ends
    along = np.gradient(pts, axis=0)
    along /= np.linalg.norm(along, axis=1, keepdims=True) + 1e-9
    steep = gaussian_filter(sample(slope, pts[:, 1] / (N - 1) * 2 - 1, pts[:, 0] / (N - 1) * 2 - 1), 8)
    s = np.linspace(0, 1, count)
    swing = np.sin(s * np.pi * 2 * 7.5 + np.radians(bearing)) + 0.35 * np.sin(s * np.pi * 2 * 3 + bearing)
    width = (3.0 + 5.0 * np.clip(steep, 0, 1.2)) * smooth(0, 0.12, s) * smooth(1, 0.86, s)
    pts += np.c_[-along[:, 1], along[:, 0]] * (swing * width)[:, None]
    row, col = (even_spacing(pts, count) / (N - 1) * 2 - 1).T
    return [[round(float(a), 4), round(float(b), 4)] for a, b in zip(col, row)]


def even_spacing(pts: np.ndarray, count: int) -> np.ndarray:
    dist = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
    at = np.linspace(0, dist[-1], count)
    return np.c_[np.interp(at, dist, pts[:, 0]), np.interp(at, dist, pts[:, 1])]


def planes(h, sky, sun) -> bytes:
    level = np.round(h / h.max() * 16383).astype(np.uint16)
    out = []
    for plane in (level >> 8, level & 255, np.round(sky * 255), np.round(sun * 255)):
        p = plane.astype(np.uint8)
        # store the change from the cell to the left: smooth ground becomes small numbers that zip well
        out.append(np.diff(p, axis=1, prepend=np.uint8(0)).astype(np.uint8).tobytes())
    return b"".join(out)


def contours(h: np.ndarray) -> str:
    size, step = 1000, HEIGHT / 26
    soft = gaussian_filter(h, 1.1)
    thin, thick = [], []
    for k in range(1, 27):
        for line in find_contours(soft, k * step):
            if len(line) < 26:
                continue
            pts = approximate_polygon(line, 0.32) / (N - 1) * size
            closed = np.allclose(line[0], line[-1])
            d = "M" + "L".join(f"{c:.0f} {r:.0f}" for r, c in (pts[:-1] if closed else pts))
            (thick if k % 5 == 0 else thin).append(d + ("Z" if closed else ""))
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}" '
        'fill="none" stroke="#000" stroke-linejoin="round">'
        f'<path stroke-width="1.5" d="{"".join(thin)}"/><path stroke-width="3" d="{"".join(thick)}"/></svg>'
    )


def skyline(h: np.ndarray, bearing: float = 250) -> str:
    """Three overlapping ridges seen from the side, nearest last, for the footer."""
    a = np.radians(bearing)
    across = np.linspace(-1.15, 1.15, 260)
    paths = []
    for (near, far), rise, fade in [((-1, -0.2), 250, 0.35), ((-0.3, 0.35), 250, 0.6), ((0.3, 0.95), 420, 1)]:
        depth = np.linspace(near, far, 90)[:, None]
        x = across * np.cos(a) + depth * np.sin(a)
        z = -across * np.sin(a) + depth * np.cos(a)
        top = gaussian_filter(sample(h, x, z).max(axis=0), 0.6)
        points = "L".join(f"{(u + 1.15) / 2.3 * 1440:.0f} {218 - y * rise:.0f}" for u, y in zip(across, top))
        paths.append(f'<path opacity="{fade}" d="M0 220L{points}L1440 220Z"/>')
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 220" preserveAspectRatio="none">'
        + "".join(paths) + "</svg>"
    )


def main() -> None:
    h = build()
    drops = rng.uniform(2, N - 3, (95_000, 2))
    h = erode(h.copy(), drops)
    h = np.clip(gaussian_filter(h, 0.7), 0, None)
    h *= smooth(1.0, 0.82, np.hypot(X, Z))  # sink the outer edge to sea level
    h = h / h.max() * HEIGHT

    slopes = [horizon(h, b) for b in range(0, 360, 30)]
    sky = np.mean([1 - np.sin(np.arctan(s)) for s in slopes], axis=0)
    # low sun from the north-west, the way relief maps are always lit
    sun = np.mean(
        [smooth(-0.05, 0.05, np.tan(np.radians(31)) - horizon(h, 225 + d)) for d in (-5, 0, 5)], axis=0
    )

    out = ROOT / "static/terrain"
    out.mkdir(parents=True, exist_ok=True)
    (out / "mountain.bin").write_bytes(gzip.compress(planes(h, sky, sun), 9, mtime=0))
    (out / "contours.svg").write_text(contours(h))
    (out / "skyline.svg").write_text(skyline(h))
    target = ROOT / "src/components/Mountain/trails.json"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps([trail(h, b) for b in VALLEYS], separators=(",", ":")) + "\n")
    for f in (out / "mountain.bin", out / "contours.svg", out / "skyline.svg", target):
        print(f"{f.relative_to(ROOT)}  {f.stat().st_size / 1024:.0f} KB")

    preview(h, sky, sun)


def preview(h, sky, sun) -> None:
    """A quick top-down picture for checking the shape, saved outside git."""
    from PIL import Image, ImageDraw

    gz, gx = np.gradient(h, 2 / (N - 1))
    lit = np.clip((gx * 0.6 + gz * 0.6 + 0.8) / np.sqrt(1 + gx**2 + gz**2), 0, 1)
    img = Image.fromarray((255 * np.clip(sky * (0.35 + 0.65 * lit * sun), 0, 1)).astype(np.uint8)).convert("RGB")
    img = img.resize((768, 768))
    draw = ImageDraw.Draw(img)
    for line in json.loads((ROOT / "src/components/Mountain/trails.json").read_text()):
        draw.line([((x + 1) * 384, (z + 1) * 384) for x, z in line], fill=(255, 210, 0), width=3)
    (ROOT / ".playwright-mcp").mkdir(exist_ok=True)
    img.save(ROOT / ".playwright-mcp/terrain.png")


if __name__ == "__main__":
    main()
