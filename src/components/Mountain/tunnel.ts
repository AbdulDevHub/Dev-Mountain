/**
 * The About tunnel, a real hole in the mountain. carve() cuts a level step and a rock face into the
 * height data, the ground shader leaves out everything inside the arch, and tunnelMesh() is the stone
 * portal with the passage behind it.
 */

/** Middle of the doorstep on the ground (-1 to 1): the front ridge, clear of the trails */
export const MOUTH: [number, number] = [-0.45, -0.014]
/** Which way it goes in. A little off the opening view, so one wall shows and it reads as deep */
const HEADING = (74 * Math.PI) / 180
/** Compass bearing, in degrees, of somebody looking straight in */
export const OUTWARD = 74 + 180
export const INWARD: [number, number] = [Math.sin(HEADING), Math.cos(HEADING)]
const ACROSS: [number, number] = [-INWARD[1], INWARD[0]]

/** Half the width of the opening, and how high its straight sides are before the arch starts */
export const HALF = 0.036
export const SIDE = 0.03
export const LENGTH = 0.18
const STONE = 0.013
const TOP = SIDE + HALF

const smooth = (low: number, high: number, v: number) => {
  const t = Math.min(Math.max((v - low) / (high - low), 0), 1)
  return t * t * (3 - 2 * t)
}

/** Small bumps, so the new rock is as rough as the old */
const bumps = (x: number, z: number) =>
  Math.sin(71 * x + 29 * z) * Math.sin(47 * z - 33 * x + 1) + 0.5 * Math.sin(139 * x - 83 * z) * Math.sin(121 * z + 57 * x)

/** Like Math.max, but the two shapes melt together over a height of `soft` */
const melt = (a: number, b: number, soft: number) => {
  const h = Math.max(soft - Math.abs(a - b), 0) / soft
  return Math.max(a, b) + (h * h * soft) / 4
}

/** Shapes the ground round the mouth, in place. Returns the height of the doorstep. */
export function carve(heights: Float32Array, grid: number): number {
  const cell = 2 / (grid - 1)
  const column = Math.round((MOUTH[0] + 1) / cell)
  const row = Math.round((MOUTH[1] + 1) / cell)
  const floor = heights[row * grid + column]
  const reach = Math.ceil(0.4 / cell)
  for (let j = row - reach; j <= row + reach; j++) {
    for (let i = column - reach; i <= column + reach; i++) {
      const x = i * cell - 1 - MOUTH[0]
      const z = j * cell - 1 - MOUTH[1]
      const side = Math.abs(x * ACROSS[0] + z * ACROSS[1])
      const depth = x * INWARD[0] + z * INWARD[1]
      const k = j * grid + i

      // The step in front of the door
      const level = (1 - smooth(HALF * 1.3, HALF * 2.8, side)) * smooth(-0.11, -0.03, depth) * (depth <= 0 ? 1 : 0)
      heights[k] += (floor - heights[k]) * level

      // A rounded headland over the passage: upright round the portal, sloping away everywhere else
      const beside = Math.max(side - HALF * 1.42, 0)
      const infront = Math.max(beside * 0.5 - depth, 0)
      if (depth <= 0 && beside === 0) continue
      const behind = Math.max(depth - LENGTH, 0)
      const crown = TOP + STONE * 0.7 + Math.min(Math.max(depth, 0) * 0.9, 0.035)
      const rough = bumps(x, z) * 0.009 * smooth(0, 0.03, beside + Math.max(depth - 0.04, 0) * 0.5)
      const rock = floor + crown + rough - beside * 1.25 - beside * beside * 6 - infront * 3.2 - behind * 1.6
      heights[k] = melt(heights[k], rock, 0.03 * smooth(0, 0.03, beside + Math.max(depth - 0.03, 0)) + 0.0001)
    }
  }
  return floor
}

/** Kinds of surface, for the shader */
const WALL = 0
const FLOOR = 1
const END = 2
const PORTAL = 3

/** Triangles as position, normal, and (kind, how far round the arch, how far in). */
export function tunnelMesh(floor: number): number[] {
  const rows: number[] = []
  type Point = { x: number; y: number; z: number; n: [number, number, number]; u: number }
  const push = (kind: number, ...points: Point[]) => {
    for (const { x, y, z, n, u } of points) {
      rows.push(
        MOUTH[0] + ACROSS[0] * x + INWARD[0] * z,
        floor + y,
        MOUTH[1] + ACROSS[1] * x + INWARD[1] * z,
        ACROSS[0] * n[0] + INWARD[0] * n[2],
        n[1],
        ACROSS[1] * n[0] + INWARD[1] * n[2],
        kind,
        u,
        z,
      )
    }
  }
  const quad = (kind: number, a: Point, b: Point, c: Point, d: Point) => push(kind, a, b, c, c, b, d)

  // The arch from the left foot over the top to the right foot, with the direction pointing outwards
  const outline: { x: number; y: number; ox: number; oy: number; u: number }[] = []
  const around = SIDE * 2 + Math.PI * HALF
  outline.push({ x: -HALF, y: 0, ox: -1, oy: 0, u: 0 })
  for (let i = 0; i <= 20; i++) {
    const angle = Math.PI * (1 - i / 20)
    const [ox, oy] = [Math.cos(angle), Math.sin(angle)]
    outline.push({ x: ox * HALF, y: SIDE + oy * HALF, ox, oy, u: (SIDE + (i / 20) * Math.PI * HALF) / around })
  }
  outline.push({ x: HALF, y: 0, ox: 1, oy: 0, u: 1 })

  const [front, back] = [-0.022, 0.03]
  for (let i = 0; i < outline.length - 1; i++) {
    const [p, q] = [outline[i], outline[i + 1]]
    const at = (o: typeof p, out: number, z: number, n: [number, number, number]): Point => ({
      x: o.x + o.ox * out,
      y: o.y + o.oy * out,
      z,
      n,
      u: o.u,
    })
    const inside = (o: typeof p): [number, number, number] => [-o.ox, -o.oy, 0]
    const outside = (o: typeof p): [number, number, number] => [o.ox, o.oy, 0]
    quad(WALL, at(p, 0, front, inside(p)), at(q, 0, front, inside(q)), at(p, 0, LENGTH, inside(p)), at(q, 0, LENGTH, inside(q)))
    const face: [number, number, number] = [0, 0, -1]
    quad(PORTAL, at(p, 0, front, face), at(q, 0, front, face), at(p, STONE, front, face), at(q, STONE, front, face))
    quad(PORTAL, at(p, STONE, front, outside(p)), at(q, STONE, front, outside(q)), at(p, STONE, back, outside(p)), at(q, STONE, back, outside(q)))
    // The far end, as a fan from the middle of the floor
    const middle: Point = { x: 0, y: 0, z: LENGTH, n: face, u: 0.5 }
    push(END, middle, at(p, 0, LENGTH, face), at(q, 0, LENGTH, face))
  }
  const up: [number, number, number] = [0, 1, 0]
  const flat = (x: number, z: number): Point => ({ x, y: 0.0015, z, n: up, u: x / HALF / 2 + 0.5 })
  quad(FLOOR, flat(-HALF, front), flat(HALF, front), flat(-HALF, LENGTH), flat(HALF, LENGTH))
  return rows
}

/** Shader code shared with the ground: x across, y up from the doorstep, z inwards. */
export const TUNNEL_SPACE = `
uniform vec3 uMouth;
vec3 inTunnel(vec3 p) {
  vec3 d = p - uMouth;
  vec2 inward = vec2(${INWARD[0].toFixed(6)}, ${INWARD[1].toFixed(6)});
  return vec3(dot(d.xz, vec2(-inward.y, inward.x)), d.y, dot(d.xz, inward));
}
// Below 0 is inside the opening
float archEdge(vec2 p) {
  return p.y > ${SIDE.toFixed(4)} ? length(p - vec2(0.0, ${SIDE.toFixed(4)})) - ${HALF.toFixed(4)} : abs(p.x) - ${HALF.toFixed(4)};
}`

export const TUNNEL_VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aInfo;
uniform mat4 uCamera;
uniform float uPull;
out vec3 vPos;
out vec3 vNormal;
out vec2 vAt;
flat out int vKind;
void main() {
  vPos = aPos;
  vNormal = aNormal;
  vAt = aInfo.yz;
  vKind = int(aInfo.x + 0.5);
  gl_Position = uCamera * vec4(aPos, 1.0);
  gl_Position.z -= uPull * gl_Position.w;
}`

export const TUNNEL_FRAGMENT = `#version 300 es
precision highp float;
in vec3 vPos;
in vec3 vNormal;
in vec2 vAt;
flat in int vKind;
uniform vec3 uEye;
uniform float uNight;
uniform float uLamp;
out vec4 color;

float joint(float v) {
  float w = fwidth(v);
  return (1.0 - smoothstep(0.03, 0.03 + w * 1.2, abs(fract(v - 0.5) - 0.5))) * (1.0 - smoothstep(0.3, 0.8, w));
}

void main() {
  vec3 warm = vec3(1.0, 0.68, 0.3);
  float depth = max(vAt.y, 0.0);
  // Daylight reaches a little way in, the lantern shines from the far end
  float daylight = exp(-depth * 22.0) * mix(0.95, 0.22, uNight);
  float lantern = exp(-(${LENGTH.toFixed(3)} - depth) * mix(15.0, 9.0, uLamp)) * mix(0.95, 1.25, uLamp);
  lantern += mix(0.03, 0.12, uNight) + uLamp * 0.08;
  vec3 c;
  if (vKind == ${PORTAL}) {
    vec3 n = normalize(vNormal);
    float sun = max(dot(n, normalize(vec3(-0.62, 0.6, -0.62))), 0.0);
    vec3 day = vec3(0.9, 0.87, 0.8) * mix(vec3(0.66, 0.71, 0.83), vec3(1.1, 1.06, 0.98), smoothstep(0.05, 0.8, sun));
    vec3 night = vec3(0.13, 0.23, 0.24) + vec3(0.2, 0.32, 0.33) * sun + warm * (0.1 + 0.12 * uLamp);
    c = mix(day, night, uNight);
    c *= 1.0 - 0.5 * joint(vAt.x * 13.0);
  } else {
    vec3 stone = vKind == ${FLOOR} ? vec3(0.84, 0.77, 0.64) : vec3(0.66, 0.6, 0.53);
    if (vKind == ${END}) {
      c = mix(vec3(1.0, 0.72, 0.32), vec3(1.0, 0.92, 0.66), uLamp * 0.6 + 0.25);
    } else {
      float rows = vKind == ${FLOOR} ? 0.0 : max(joint(vAt.y * 34.0), joint(vAt.x * 13.0));
      c = stone * (vec3(0.86, 0.93, 1.0) * daylight + warm * 1.25 * lantern) * (1.0 - 0.35 * rows);
    }
  }
  vec3 mist = mix(vec3(0.85, 0.925, 0.93), vec3(0.07, 0.15, 0.17), uNight);
  c = mix(c, mist, smoothstep(1.4, 4.2, distance(uEye, vPos)) * 0.35);
  color = vec4(c, 1.0);
}`

/** Where the label goes: over the top of the portal. */
export const LABEL_LIFT = TOP + STONE + 0.004

