import { carve } from "./tunnel"

/** Height data made by scripts/make_terrain.py, with the tunnel cut into it. */

export const GRID = 384
export const PEAK = 0.62

export type Terrain = {
  heights: Float32Array
  /** One RGBA texel per cell: normal x, normal z, open sky, sunlight */
  surface: Uint8Array
  /** Ground height at a spot, x and z from -1 to 1 */
  at: (x: number, z: number) => number
  /** Where the highest point is */
  summit: [number, number]
  /** Height of the tunnel's doorstep */
  door: number
}

export async function loadTerrain(url: string): Promise<Terrain> {
  const response = await fetch(url)
  if (!response.ok || !response.body) throw new Error(`Map data did not load (${response.status})`)
  const raw = new Uint8Array(
    await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),
  )
  const cells = GRID * GRID
  // Each row stores the change from the cell to its left, so add them back up.
  for (let start = 0; start < raw.length; start += GRID) {
    for (let i = 1; i < GRID; i++) raw[start + i] += raw[start + i - 1]
  }

  const heights = new Float32Array(cells)
  for (let i = 0; i < cells; i++) heights[i] = (((raw[i] << 8) | raw[cells + i]) / 16383) * PEAK
  const door = carve(heights, GRID)

  const surface = new Uint8Array(cells * 4)
  const span = 4 / (GRID - 1)
  for (let z = 0; z < GRID; z++) {
    for (let x = 0; x < GRID; x++) {
      const i = z * GRID + x
      const left = heights[x > 0 ? i - 1 : i]
      const right = heights[x < GRID - 1 ? i + 1 : i]
      const up = heights[z > 0 ? i - GRID : i]
      const down = heights[z < GRID - 1 ? i + GRID : i]
      const nx = (left - right) / span
      const nz = (up - down) / span
      const length = Math.hypot(nx, 1, nz)
      surface[i * 4] = Math.round((nx / length) * 127.5 + 127.5)
      surface[i * 4 + 1] = Math.round((nz / length) * 127.5 + 127.5)
      surface[i * 4 + 2] = raw[cells * 2 + i]
      surface[i * 4 + 3] = raw[cells * 3 + i]
    }
  }

  const at = (x: number, z: number): number => {
    const u = Math.min(Math.max(((x + 1) / 2) * (GRID - 1), 0), GRID - 1.001)
    const v = Math.min(Math.max(((z + 1) / 2) * (GRID - 1), 0), GRID - 1.001)
    const i = Math.floor(u)
    const j = Math.floor(v)
    const fu = u - i
    const fv = v - j
    const k = j * GRID + i
    return (
      (heights[k] * (1 - fu) + heights[k + 1] * fu) * (1 - fv) +
      (heights[k + GRID] * (1 - fu) + heights[k + GRID + 1] * fu) * fv
    )
  }
  const top = heights.reduce((best, height, i) => (height > heights[best] ? i : best), 0)
  const summit: [number, number] = [
    ((top % GRID) / (GRID - 1)) * 2 - 1,
    (Math.floor(top / GRID) / (GRID - 1)) * 2 - 1,
  ]
  return { heights, surface, at, summit, door }
}
