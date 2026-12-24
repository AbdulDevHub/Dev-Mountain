type Vec = [number, number, number]

const corners: Vec[] = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z): Vec => [x, y, z])))

// Each side of the box: the way it faces, and its corners in order around the edge.
const sides: { normal: Vec; corners: number[] }[] = [
  { normal: [1, 0, 0], corners: [4, 5, 7, 6] },
  { normal: [-1, 0, 0], corners: [0, 1, 3, 2] },
  { normal: [0, 1, 0], corners: [2, 3, 7, 6] },
  { normal: [0, -1, 0], corners: [0, 1, 5, 4] },
  { normal: [0, 0, 1], corners: [1, 3, 7, 5] },
  { normal: [0, 0, -1], corners: [0, 2, 6, 4] },
]

const tilt = 0.45
const light: Vec = [0.42, 0.57, 0.71]

/** Turn around the y axis, then tip forwards. The same order as rotation.set(tilt, turn, 0) in three.js. */
function rotate([x, y, z]: Vec, turn: number): Vec {
  const x1 = x * Math.cos(turn) + z * Math.sin(turn)
  const z1 = -x * Math.sin(turn) + z * Math.cos(turn)
  return [x1, y * Math.cos(tilt) - z1 * Math.sin(tilt), y * Math.sin(tilt) + z1 * Math.cos(tilt)]
}

const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

/** The visible sides of a 2x2x2 box, as points from -1 to 1 on screen, with how brightly each is lit. */
export function drawBox(turnDegrees: number, distance: number, fov: number): { points: [number, number][]; lit: number }[] {
  const turn = (turnDegrees * Math.PI) / 180
  const zoom = 1 / Math.tan((fov * Math.PI) / 360)
  const world = corners.map((corner) => rotate(corner, turn))
  return sides.flatMap((side) => {
    const normal = rotate(side.normal, turn)
    // A side faces the camera when the camera is in front of its surface.
    if (dot(normal, [0, 0, distance]) <= 1) return []
    const points = side.corners.map((i): [number, number] => {
      const [x, y, z] = world[i]
      return [(x * zoom) / (distance - z), (y * zoom) / (distance - z)]
    })
    return [{ points, lit: Math.max(0, dot(normal, light)) }]
  })
}
