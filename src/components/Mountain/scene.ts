import { TRAILS, type Place } from "./places"
import { GRID, PEAK, type Terrain } from "./terrain"
import { LENGTH, MOUTH, TUNNEL_FRAGMENT, TUNNEL_SPACE, TUNNEL_VERTEX, tunnelMesh } from "./tunnel"

/**
 * Draws the relief map with plain WebGL2 (no 3D library): the ground with contour lines printed on
 * it, one dashed trail per valley, and one marker per page. It only draws when asked to.
 */

type Vec3 = [number, number, number]

export type View = {
  /** Where the camera stands, in degrees around the mountain */
  bearing: number
  /** Degrees above the horizon */
  tilt: number
  distance: number
  target: Vec3
  /** Slides the picture across the screen: 1 is half the screen */
  shiftX: number
  shiftY: number
}

export type Look = {
  view: View
  /** 0 to 1 per valley: how lit up its trail and markers are */
  active: number[]
  /** 0 to 1 per valley: how much of the trail is drawn */
  drawn: number[]
  /** Lifts one category's markers above the rest, or -1 */
  group: number
  /** Index of the marker under the pointer or focus, or -1 */
  picked: number
  /** 0 is day, 1 is night */
  night: number
  /** 0 to 1: how bright the light in the tunnel is */
  lamp: number
}

const GROUND_VERTEX = `#version 300 es
precision highp float;
uniform mat4 uCamera;
uniform highp sampler2D uHeights;
uniform int uGrid;
out vec3 vPos;
out vec2 vUv;
void main() {
  ivec2 cell = ivec2(gl_VertexID % uGrid, gl_VertexID / uGrid);
  vUv = (vec2(cell) + 0.5) / float(uGrid);
  vec2 ground = vec2(cell) / float(uGrid - 1) * 2.0 - 1.0;
  vPos = vec3(ground.x, texelFetch(uHeights, cell, 0).r, ground.y);
  gl_Position = uCamera * vec4(vPos, 1.0);
}`

const GROUND_FRAGMENT = `#version 300 es
precision highp float;
in vec3 vPos;
in vec2 vUv;
uniform sampler2D uSurface;
uniform vec3 uEye;
uniform float uNight;
uniform float uPeak;
uniform float uLamp;
out vec4 color;
${TUNNEL_SPACE}

void main() {
  // The way into the tunnel
  vec3 t = inTunnel(vPos);
  float edge = archEdge(t.xy);
  if (edge < 0.004 && t.y > 0.001 && t.z > -0.03 && t.z < ${LENGTH.toFixed(3)}) discard;
  vec4 s = texture(uSurface, vUv);
  vec2 n2 = s.xy * 2.0 - 1.0;
  vec3 n = vec3(n2.x, sqrt(max(1.0 - dot(n2, n2), 0.0)), n2.y);
  float sky = s.z;
  float h = vPos.y / uPeak;
  float r = length(vPos.xz);
  float steep = 1.0 - n.y;
  float facing = dot(n, normalize(vec3(-0.62, 0.6, -0.62)));
  float light = max(facing, 0.0) * mix(0.32, 1.0, s.w);

  // Day: meadow, then stone, then snow, with warm sun and violet shade
  vec3 meadow = mix(vec3(0.55, 0.75, 0.56), vec3(0.78, 0.86, 0.62), smoothstep(0.02, 0.3, h));
  vec3 stone = vec3(0.86, 0.81, 0.72);
  vec3 day = mix(meadow, stone, smoothstep(0.2, 0.5, h + steep * 0.35));
  float snow = smoothstep(0.4, 0.6, h - steep * 0.22 + 0.06);
  day = mix(day, vec3(0.98, 0.99, 1.0), snow);
  day *= mix(vec3(0.69, 0.76, 0.9), vec3(1.1, 1.06, 0.97), smoothstep(0.02, 0.75, light));
  day *= mix(0.78, 1.02, smoothstep(0.35, 0.95, sky));

  // Night: deep spruce ground with moonlight on the same faces
  vec3 dark = mix(vec3(0.045, 0.13, 0.13), vec3(0.09, 0.2, 0.2), smoothstep(0.0, 0.5, h));
  vec3 night = dark + vec3(0.2, 0.36, 0.38) * smoothstep(0.05, 0.9, light) * mix(0.75, 1.0, h);
  night = mix(night, night * 1.25 + vec3(0.1, 0.14, 0.17), snow * smoothstep(0.1, 0.7, light));
  night *= mix(0.55, 1.05, smoothstep(0.35, 0.95, sky));

  vec3 c = mix(day, night, uNight);

  // Contour lines, every fifth one heavier, thinned out where they would run together
  float f = h * 26.0;
  float w = fwidth(f);
  float thin = 1.0 - smoothstep(0.5, 1.3, abs(fract(f - 0.5) - 0.5) / w);
  float g = f / 5.0;
  float thick = 1.0 - smoothstep(0.9, 1.8, abs(fract(g - 0.5) - 0.5) / (w / 5.0));
  float ink = max(thin * 0.34, thick * 0.6) * (1.0 - smoothstep(0.25, 0.7, w)) * smoothstep(0.01, 0.03, h);
  vec3 dayInk = mix(vec3(0.13, 0.33, 0.25), vec3(0.2, 0.42, 0.62), snow);
  c = mix(c, mix(dayInk, vec3(0.45, 0.85, 0.76), uNight), ink * mix(1.0, 0.62, uNight));

  // Lantern light on the doorstep
  float spill = exp(-dot(t.xz * vec2(13.0, 9.0), t.xz * vec2(13.0, 9.0))) * (1.0 - smoothstep(-0.04, 0.03, t.z)) * exp(-abs(t.y) * 26.0);
  c += vec3(1.0, 0.62, 0.24) * spill * (mix(0.06, 0.4, uNight) + 0.18 * uLamp);

  // Mist: the far side and the outer edge melt into the page
  vec3 mist = mix(vec3(0.85, 0.925, 0.93), vec3(0.07, 0.15, 0.17), uNight);
  float far = smoothstep(1.4, 4.2, distance(uEye, vPos)) * 0.5;
  c = mix(c, mist, clamp(far * (1.0 - h * 0.6), 0.0, 1.0));
  float alpha = 1.0 - smoothstep(0.76, 0.98, r + (0.03 - vPos.y) * 0.6);
  color = vec4(c * alpha, alpha);
}`

const TRAIL_VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aBefore;
layout(location = 2) in vec3 aAfter;
layout(location = 3) in vec3 aInfo; // side, how far along, valley
uniform mat4 uCamera;
uniform vec2 uSize;
uniform float uActive[${TRAILS.length}];
uniform float uDrawn[${TRAILS.length}];
uniform float uScale;
out float vAlong;
out float vSide;
flat out float vOn;
flat out float vEnd;
vec2 onScreen(vec3 p) {
  vec4 q = uCamera * vec4(p, 1.0);
  return q.xy / max(q.w, 0.01) * uSize;
}
void main() {
  int valley = int(aInfo.z);
  vOn = uActive[valley];
  vEnd = uDrawn[valley];
  vAlong = aInfo.y;
  vSide = aInfo.x;
  vec4 p = uCamera * vec4(aPos, 1.0);
  vec2 along = onScreen(aAfter) - onScreen(aBefore);
  along = length(along) > 0.001 ? normalize(along) : vec2(1.0, 0.0);
  float width = mix(2.2, 5.0, vOn) * uScale;
  p.xy += vec2(-along.y, along.x) * aInfo.x * width / uSize * p.w;
  p.z -= 0.004 * p.w;
  gl_Position = p;
}`

const TRAIL_FRAGMENT = `#version 300 es
precision highp float;
in float vAlong;
in float vSide;
flat in float vOn;
flat in float vEnd;
uniform float uNight;
out vec4 color;
void main() {
  if (vAlong > vEnd) discard;
  float edge = fwidth(vSide);
  float body = 1.0 - smoothstep(0.55 - edge, 0.55 + edge, abs(vSide));
  float line = 1.0 - smoothstep(1.0 - edge * 2.0, 1.0, abs(vSide));
  vec3 yellow = vec3(1.0, 0.8, 0.06);
  vec3 casing = mix(vec3(0.1, 0.22, 0.17), vec3(0.03, 0.09, 0.09), uNight);
  vec3 c = mix(casing, yellow, body);
  float alpha = line * mix(mix(0.42, 0.3, uNight), 1.0, vOn);
  color = vec4(c * alpha, alpha);
}`

const MARKER_VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aInfo; // valley, category, index
uniform mat4 uCamera;
uniform float uActive[${TRAILS.length}];
uniform float uDrawn[${TRAILS.length}];
uniform float uGroup;
uniform float uPicked;
uniform float uScale;
uniform float uNight;
out float vOn;
flat out float vPicked;
flat out float vRadius;
void main() {
  int valley = int(aInfo.x);
  float on = uActive[valley];
  float mine = uGroup < 0.0 ? 1.0 : (abs(aInfo.y - uGroup) < 0.5 ? 1.0 : 0.0);
  vPicked = abs(aInfo.z - uPicked) < 0.5 ? 1.0 : 0.0;
  vOn = on * mix(0.35, 1.0, mine);
  vec4 p = uCamera * vec4(aPos, 1.0);
  float radius = mix(2.6, 6.2, on) * mix(0.72, uGroup < 0.0 ? 1.0 : 1.18, mix(1.0, mine, on));
  radius = max(radius, vPicked * 9.5) * uScale;
  vRadius = radius;
  p.z -= 0.012 * p.w;
  gl_Position = p;
  // Room around the dot for the lantern glow at night
  gl_PointSize = radius * 2.0 * 3.2;
}`

const MARKER_FRAGMENT = `#version 300 es
precision highp float;
in float vOn;
flat in float vPicked;
flat in float vRadius;
uniform float uNight;
out vec4 color;
void main() {
  float d = length(gl_PointCoord * 2.0 - 1.0) * 3.2; // 1 is the edge of the dot
  float px = 1.0 / vRadius;
  float dot_ = 1.0 - smoothstep(1.0 - px, 1.0 + px * 0.5, d);
  float core = 1.0 - smoothstep(0.66 - px, 0.66 + px, d);
  vec3 ring = mix(vec3(0.08, 0.2, 0.15), vec3(0.03, 0.09, 0.09), uNight);
  vec3 quiet = mix(vec3(1.0), vec3(0.98, 0.82, 0.42), uNight);
  vec3 fill = mix(quiet, vec3(1.0, 0.8, 0.06), max(vOn, vPicked));
  vec4 c = vec4(mix(ring, fill, core) * dot_, dot_);
  float glow = exp(-d * d * 0.55) * uNight * mix(0.3, 0.75, max(vOn, vPicked));
  c.rgb += vec3(1.0, 0.72, 0.25) * glow * (1.0 - dot_);
  c.a = max(c.a, glow * 0.6);
  color = c;
}`

function program(gl: WebGL2RenderingContext, vertex: string, fragment: string): WebGLProgram {
  const made = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type) as WebGLShader
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(made, shader)
  }
  gl.linkProgram(made)
  if (!gl.getProgramParameter(made, gl.LINK_STATUS)) {
    const shaders = gl.getAttachedShaders(made) ?? []
    const log = shaders.map((shader) => gl.getShaderInfoLog(shader)).join("\n")
    throw new Error(`Map shader failed: ${gl.getProgramInfoLog(made)} ${log}`)
  }
  return made
}

const LENS = 30 // degrees, top to bottom

function eyeOf(view: View): Vec3 {
  const yaw = (view.bearing * Math.PI) / 180
  const tilt = (view.tilt * Math.PI) / 180
  return [
    view.target[0] + Math.sin(yaw) * Math.cos(tilt) * view.distance,
    view.target[1] + Math.sin(tilt) * view.distance,
    view.target[2] + Math.cos(yaw) * Math.cos(tilt) * view.distance,
  ]
}

/** Camera matrix, column by column. */
function cameraOf(view: View, aspect: number): Float32Array<ArrayBuffer> {
  const eye = eyeOf(view)
  const toward = [0, 1, 2].map((i) => eye[i] - view.target[i])
  const len = Math.hypot(...toward)
  const f = toward.map((v) => v / len)
  const flat = Math.hypot(f[2], f[0])
  const s = [f[2] / flat, 0, -f[0] / flat]
  const u = [f[1] * s[2] - f[2] * s[1], f[2] * s[0] - f[0] * s[2], f[0] * s[1] - f[1] * s[0]]
  const move = (axis: number[]) => -(axis[0] * eye[0] + axis[1] * eye[1] + axis[2] * eye[2])
  const zoom = 1 / Math.tan((LENS * Math.PI) / 360)
  const near = 0.1
  const far = 12
  const a = (far + near) / (near - far)
  const b = (2 * far * near) / (near - far)
  const out = new Float32Array(16)
  for (let i = 0; i < 4; i++) {
    const sx = i < 3 ? s[i] : move(s)
    const uy = i < 3 ? u[i] : move(u)
    const fz = i < 3 ? f[i] : move(f)
    out[i * 4] = (zoom / aspect) * sx - view.shiftX * fz
    out[i * 4 + 1] = zoom * uy - view.shiftY * fz
    out[i * 4 + 2] = a * fz + (i === 3 ? b : 0)
    out[i * 4 + 3] = -fz
  }
  return out
}

export class MountainScene {
  private gl: WebGL2RenderingContext
  private ground: { program: WebGLProgram; vao: WebGLVertexArrayObject; count: number }
  private tunnel: { program: WebGLProgram; vao: WebGLVertexArrayObject; count: number }
  private trails: { program: WebGLProgram; vao: WebGLVertexArrayObject; count: number }
  private markers: { program: WebGLProgram; vao: WebGLVertexArrayObject; count: number }
  private camera: Float32Array<ArrayBuffer> = new Float32Array(16)
  private eye: Vec3 = [0, 0, 0]
  private width = 1
  private height = 1
  private scale = 1
  private spots: Vec3[]

  constructor(
    private canvas: HTMLCanvasElement,
    private terrain: Terrain,
    places: Place[],
    /** Draw every 2nd grid line, for phones: a quarter of the triangles */
    private coarse: boolean,
  ) {
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, stencil: true, premultipliedAlpha: true })
    if (!gl) throw new Error("WebGL2 is not available")
    this.gl = gl
    this.spots = places.map(({ x, z }) => [x, terrain.at(x, z) + 0.004, z])
    this.ground = this.makeGround()
    this.tunnel = this.makeTunnel()
    this.trails = this.makeTrails()
    this.markers = this.makeMarkers(places)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.depthFunc(gl.LEQUAL)
  }

  private makeGround() {
    const { gl, terrain } = this
    const made = program(gl, GROUND_VERTEX, GROUND_FRAGMENT)
    const texture = (unit: number) => {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    }
    texture(0)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, GRID, GRID, 0, gl.RED, gl.FLOAT, terrain.heights)
    texture(1)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, GRID, GRID, 0, gl.RGBA, gl.UNSIGNED_BYTE, terrain.surface)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)

    const cells: number[] = []
    const step = this.coarse ? 2 : 1
    for (let z = 0; z < GRID - step; z += step) {
      for (let x = 0; x < GRID - step; x += step) {
        const px = ((x + 0.5) / (GRID - 1)) * 2 - 1
        const pz = ((z + 0.5) / (GRID - 1)) * 2 - 1
        if (px * px + pz * pz > 1.0) continue // beyond the mist
        const i = z * GRID + x
        const below = i + GRID * step
        cells.push(i, below, i + step, i + step, below, below + step)
      }
    }
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(cells), gl.STATIC_DRAW)
    gl.bindVertexArray(null)
    gl.useProgram(made)
    gl.uniform1i(gl.getUniformLocation(made, "uHeights"), 0)
    gl.uniform1i(gl.getUniformLocation(made, "uSurface"), 1)
    gl.uniform1i(gl.getUniformLocation(made, "uGrid"), GRID)
    gl.uniform1f(gl.getUniformLocation(made, "uPeak"), PEAK)
    return { program: made, vao, count: cells.length }
  }

  /** Uploads interleaved vec3 columns and returns the vertex array. */
  private upload(rows: number[], columns: number) {
    const { gl } = this
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rows), gl.STATIC_DRAW)
    for (let i = 0; i < columns; i++) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, columns * 12, i * 12)
    }
    gl.bindVertexArray(null)
    return vao
  }

  private makeTunnel() {
    const rows = tunnelMesh(this.terrain.door)
    const made = program(this.gl, TUNNEL_VERTEX, TUNNEL_FRAGMENT)
    return { program: made, vao: this.upload(rows, 3), count: rows.length / 9 }
  }

  private makeTrails() {
    const rows: number[] = []
    TRAILS.forEach((line, valley) => {
      const points = line.map(([x, z]): Vec3 => [x, this.terrain.at(x, z) + 0.003, z])
      const corner = (i: number, side: number) => {
        const before = points[Math.max(i - 1, 0)]
        const after = points[Math.min(i + 1, points.length - 1)]
        rows.push(...points[i], ...before, ...after, side, i / (points.length - 1), valley)
      }
      for (let i = 0; i < points.length - 1; i++) {
        for (const [j, side] of [
          [i, -1],
          [i, 1],
          [i + 1, -1],
          [i + 1, -1],
          [i, 1],
          [i + 1, 1],
        ]) {
          corner(j, side)
        }
      }
    })
    const made = program(this.gl, TRAIL_VERTEX, TRAIL_FRAGMENT)
    return { program: made, vao: this.upload(rows, 4), count: rows.length / 12 }
  }

  private makeMarkers(places: Place[]) {
    const rows = places.flatMap((place, i) => [...this.spots[i], place.valley, place.group, i])
    const made = program(this.gl, MARKER_VERTEX, MARKER_FRAGMENT)
    return { program: made, vao: this.upload(rows, 2), count: places.length }
  }

  resize(width: number, height: number, density: number) {
    this.width = width
    this.height = height
    this.scale = density
    this.canvas.width = Math.round(width * density)
    this.canvas.height = Math.round(height * density)
  }

  draw(look: Look) {
    const { gl } = this
    this.camera = cameraOf(look.view, this.width / this.height)
    this.eye = eyeOf(look.view)
    gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.enable(gl.DEPTH_TEST)
    gl.depthMask(true)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT)

    for (const part of [this.ground, this.tunnel, this.trails, this.markers]) {
      const at = (name: string) => gl.getUniformLocation(part.program, name)
      gl.useProgram(part.program)
      gl.uniformMatrix4fv(at("uCamera"), false, this.camera)
      gl.uniform1f(at("uNight"), look.night)
      gl.bindVertexArray(part.vao)
      if (part === this.ground || part === this.tunnel) {
        gl.uniform3fv(at("uEye"), this.eye)
        gl.uniform3f(at("uMouth"), MOUTH[0], this.terrain.door, MOUTH[1])
        gl.uniform1f(at("uLamp"), look.lamp)
        if (part === this.ground) gl.drawElements(gl.TRIANGLES, part.count, gl.UNSIGNED_INT, 0)
        else this.drawTunnel(part.count, at("uPull"))
        gl.depthMask(part === this.ground)
        continue
      }
      gl.uniform1fv(at("uActive"), look.active)
      gl.uniform1fv(at("uDrawn"), look.drawn)
      gl.uniform1f(at("uScale"), this.scale)
      gl.uniform2f(at("uSize"), this.canvas.width, this.canvas.height)
      gl.uniform1f(at("uGroup"), look.group)
      gl.uniform1f(at("uPicked"), look.picked)
      gl.drawArrays(part === this.markers ? gl.POINTS : gl.TRIANGLES, 0, part.count)
    }
    gl.bindVertexArray(null)
  }

  /**
   * Markers and trails are drawn a little nearer than they are, so slopes do not cut them. That also
   * lets them show through thin rock, which looks wrong inside the tunnel. So the tunnel is drawn
   * twice: once to see, marking its pixels, and once more on those pixels only, nearer by the same amount.
   */
  private drawTunnel(count: number, pull: WebGLUniformLocation | null) {
    const { gl } = this
    gl.enable(gl.STENCIL_TEST)
    gl.stencilFunc(gl.ALWAYS, 1, 1)
    gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE)
    gl.uniform1f(pull, 0)
    gl.drawArrays(gl.TRIANGLES, 0, count)
    gl.stencilFunc(gl.EQUAL, 1, 1)
    gl.colorMask(false, false, false, false)
    gl.uniform1f(pull, 0.013)
    gl.drawArrays(gl.TRIANGLES, 0, count)
    gl.colorMask(true, true, true, true)
    gl.disable(gl.STENCIL_TEST)
  }

  /** Screen position of a spot, and whether the ground hides it. */
  project([x, y, z]: Vec3): { x: number; y: number; hidden: boolean } {
    const m = this.camera
    const w = m[3] * x + m[7] * y + m[11] * z + m[15]
    if (w <= 0.05) return { x: 0, y: 0, hidden: true }
    return {
      x: (((m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * 0.5 + 0.5) * this.width,
      y: (0.5 - ((m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * 0.5) * this.height,
      hidden: this.blocked([x, y, z]),
    }
  }

  private blocked([x, y, z]: Vec3): boolean {
    const reach = 1.1
    const d = [this.eye[0] - x, this.eye[1] - y, this.eye[2] - z]
    const len = Math.hypot(...d)
    for (let i = 2; i <= 44; i++) {
      const s = ((i / 44) * reach) / len
      const height = y + d[1] * s
      if (height > PEAK) return false
      if (this.terrain.at(x + d[0] * s, z + d[2] * s) > height + 0.012) return true
    }
    return false
  }

  /** The visible marker nearest to a screen point, or -1. */
  pick(px: number, py: number, reach: number, allow: (index: number) => boolean): number {
    let best = -1
    let nearest = reach
    this.spots.forEach((spot, i) => {
      if (!allow(i)) return
      const at = this.project(spot)
      const gap = Math.hypot(at.x - px, at.y - py)
      if (!at.hidden && gap < nearest) {
        nearest = gap
        best = i
      }
    })
    return best
  }

  spot(index: number): Vec3 {
    return this.spots[index]
  }

  /** A spot on the ground, lifted a little */
  above(x: number, z: number, lift: number): Vec3 {
    return [x, this.terrain.at(x, z) + lift, z]
  }

  destroy() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext()
  }
}
