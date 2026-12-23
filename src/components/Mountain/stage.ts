import { placePages, alongTrail, TRAILS, type Place, type Valley } from "./places"
import { MountainScene, type Look, type View } from "./scene"
import { loadTerrain, type Terrain } from "./terrain"
import { LABEL_LIFT, MOUTH, OUTWARD } from "./tunnel"

/**
 * Runs the homepage map: walks the camera around the mountain as the page scrolls, and handles
 * dragging, hovering and clicking markers. Everything here is plain DOM so scrolling never
 * re-renders React.
 */

export type Pinned = {
  element: HTMLElement
  /** Spot on the ground, -1 to 1 */
  x: number
  z: number
  lift: number
  /** Which valley must be on screen for it to show, -1 for the opening view */
  valley: number
  /** One more stop where it shows */
  also?: number
  /** Gives the element its height above the ground in pixels, as --tall */
  tall?: boolean
}

type Options = {
  frame: HTMLElement
  chapters: () => HTMLElement[]
  pins: () => Pinned[]
  /** Stands on the highest point, in every view */
  flag: () => HTMLElement | null
  /** Drift down behind the mountain while scrolling */
  titles: () => (HTMLElement | null)[]
  valleys: Valley[]
  dataUrl: string
  night: boolean
  onPick: (place: Place | null) => void
  onChapter: (index: number) => void
  onOpen: (place: Place) => void
  /** The graphics card dropped the picture */
  onLost: () => void
}

const OPENING = 268
const clamp = (v: number, low: number, high: number) => Math.min(Math.max(v, low), high)
const ease = (t: number) => t * t * (3 - 2 * t)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Compass bearing of each valley, always increasing so the walk never doubles back. */
const BEARINGS = TRAILS.reduce<number[]>((list, line) => {
  const [x, z] = line[0]
  let bearing = (Math.atan2(x, z) * 180) / Math.PI
  while (bearing < (list.at(-1) ?? OPENING)) bearing += 360
  return [...list, bearing]
}, [])

/** The last stop of the walk, after the valleys: in front of the tunnel */
export const ABOUT = TRAILS.length
/** A little to one side, so a wall of the passage shows */
let aboutBearing = OUTWARD + 14
while (aboutBearing < BEARINGS[ABOUT - 1]) aboutBearing += 360

function blend(a: View, b: View, t: number): View {
  return {
    bearing: mix(a.bearing, b.bearing, t),
    tilt: mix(a.tilt, b.tilt, t),
    distance: mix(a.distance, b.distance, t),
    target: [
      mix(a.target[0], b.target[0], t),
      mix(a.target[1], b.target[1], t),
      mix(a.target[2], b.target[2], t),
    ],
    shiftX: mix(a.shiftX, b.shiftX, t),
    shiftY: mix(a.shiftY, b.shiftY, t),
  }
}

export class MountainStage {
  readonly places: Place[]
  private scene: MountainScene | null = null
  private terrain: Terrain | null = null
  private canvas = document.createElement("canvas")
  private look: Look
  private raf = 0
  private last = 0
  private started = 0
  private width = 0
  private height = 0
  private chapter = -1
  private picked = -1
  private group = -1
  private preview = -1
  private lamp = false
  private drag: { x: number; y: number; moved: number; id: number } | null = null
  private turn = { bearing: 0, tilt: 0 }
  private lean = { x: 0, y: 0 }
  private calm = window.matchMedia("(prefers-reduced-motion: reduce)")
  private stops = new AbortController()
  private onScreen = true

  constructor(private options: Options) {
    this.places = placePages(options.valleys)
    this.look = {
      view: this.openingView(),
      active: TRAILS.map(() => 0),
      drawn: TRAILS.map(() => 0),
      group: -1,
      picked: -1,
      night: options.night ? 1 : 0,
      lamp: 0,
    }
    this.night = options.night
  }

  night: boolean

  async start(): Promise<void> {
    const terrain = await loadTerrain(this.options.dataUrl)
    if (this.stops.signal.aborted) return
    this.terrain = terrain
    this.canvas.setAttribute("aria-hidden", "true")
    this.scene = new MountainScene(this.canvas, terrain, this.places, window.innerWidth < 997)
    this.options.frame.prepend(this.canvas)

    const on = { signal: this.stops.signal, passive: true }
    window.addEventListener("scroll", this.wake, on)
    this.calm.addEventListener("change", this.wake, on)
    this.canvas.addEventListener("pointerdown", this.press, on)
    this.canvas.addEventListener("pointermove", this.move, on)
    this.canvas.addEventListener("pointerup", this.release, on)
    this.canvas.addEventListener("pointercancel", this.release, on)
    this.canvas.addEventListener("pointerleave", this.leave, on)
    this.canvas.addEventListener("webglcontextlost", this.options.onLost, on)

    const size = new ResizeObserver(() => {
      this.width = this.options.frame.clientWidth
      this.height = this.options.frame.clientHeight
      const phone = this.width < 997
      this.scene?.resize(this.width, this.height, Math.min(devicePixelRatio, phone ? 1.75 : 2))
      this.wake()
    })
    size.observe(this.options.frame)
    const seen = new IntersectionObserver(([entry]) => {
      this.onScreen = entry.isIntersecting
      this.wake()
    })
    seen.observe(this.options.frame)
    this.stops.signal.addEventListener("abort", () => {
      size.disconnect()
      seen.disconnect()
    })
    this.started = performance.now()
    this.options.frame.dataset.ready = "true"
  }

  destroy() {
    this.stops.abort()
    cancelAnimationFrame(this.raf)
    this.scene?.destroy()
    this.scene = null
    this.canvas.remove()
    delete this.options.frame.dataset.ready
  }

  setNight(night: boolean) {
    this.night = night
    this.wake()
  }

  /** Lights up one page's marker, for example while its link has focus. */
  point(place: Place | null) {
    this.picked = place ? this.places.findIndex(({ id }) => id === place.id) : -1
    this.wake()
  }

  /** Lifts one category's markers above the rest of its valley. */
  pointGroup(group: number) {
    this.group = group
    this.wake()
  }

  /** Turns up the light in the tunnel. */
  light(on: boolean) {
    this.lamp = on
    this.wake()
  }

  /** Turns the opening view towards a valley without scrolling. */
  peek(valley: number) {
    this.preview = valley
    this.wake()
  }

  wake = () => {
    if (!this.raf && this.scene && this.onScreen) {
      this.last = performance.now()
      this.raf = requestAnimationFrame(this.tick)
    }
  }

  private get phone() {
    return this.width < 997
  }

  private openingView(): View {
    const phone = this.phone
    return {
      bearing: OPENING,
      tilt: phone ? 17 : 13,
      distance: phone ? 3.9 : 2.42,
      target: [0, 0.2, 0],
      shiftX: phone ? 0.1 : -0.37,
      shiftY: phone ? 0.02 : 0.02,
    }
  }

  private chapterView(valley: number, climb: number): View {
    const phone = this.phone
    if (valley === ABOUT) {
      const [x, z] = MOUTH
      return {
        bearing: aboutBearing + mix(-6, 6, climb),
        tilt: 15,
        distance: phone ? 1.5 : 1.15,
        target: [x, (this.terrain?.door ?? 0.1) + LABEL_LIFT / 2, z],
        shiftX: phone ? 0 : 0.34,
        shiftY: phone ? 0.42 : 0.02,
      }
    }
    const [ax, az] = alongTrail(valley, mix(0.3, 0.46, climb))
    const [bx, bz] = alongTrail(valley, mix(0.42, 0.58, climb))
    const x = (ax + bx) / 2
    const z = (az + bz) / 2
    return {
      bearing: BEARINGS[valley] + mix(-9, 9, climb),
      tilt: 34,
      distance: phone ? 2.5 : 1.85,
      target: [x, (this.terrain?.at(x, z) ?? 0.1) * 0.8, z],
      shiftX: phone ? 0 : 0.34,
      shiftY: phone ? 0.42 : 0.02,
    }
  }

  /** Works out where the walk is from the real positions of the chapters on the page. */
  private walk(): { view: View; active: number[]; chapter: number } {
    const screen = window.innerHeight
    const spans = this.options.chapters().map((element) => {
      const box = element.getBoundingClientRect()
      return { start: box.top - screen * 0.42, end: box.bottom - screen * 0.58 }
    })
    const next = spans.findIndex((span) => span.end > 0)
    const at = next === -1 ? spans.length - 1 : next
    const span = spans[at]
    const active = TRAILS.map(() => 0)
    if (!span) return { view: this.openingView(), active, chapter: -1 }

    if (span.start <= 0 || next === -1) {
      active[at] = 1
      const climb = clamp(-span.start / Math.max(span.end - span.start, 1), 0, 1)
      return { view: this.chapterView(at, this.calm.matches ? 0.5 : climb), active, chapter: at }
    }

    // Between two stops: leave the last one, arrive at the next one
    const from = at > 0 ? spans[at - 1].end : -window.scrollY
    const t = clamp(-from / Math.max(span.start - from, 1), 0, 1)
    const opening = at === 0
    const arriving = t > 0.5
    if (this.calm.matches) {
      if (arriving) active[at] = 1
      else if (!opening) active[at - 1] = 1
      else active.fill(0.7)
      const view = arriving
        ? this.chapterView(at, 0.5)
        : opening
          ? this.openingView()
          : this.chapterView(at - 1, 0.5)
      return { view, active, chapter: arriving ? at : at - 1 }
    }
    const before = opening ? this.openingView() : this.chapterView(at - 1, 1)
    if (opening) active.fill(0.7 * (1 - ease(t)))
    else active[at - 1] = 1 - ease(clamp(t * 2, 0, 1))
    active[at] = Math.max(active[at], ease(clamp(t * 2 - 1, 0, 1)))
    return {
      view: blend(before, this.chapterView(at, 0), ease(t)),
      active,
      chapter: arriving ? at : at - 1,
    }
  }

  private tick = (now: number) => {
    this.raf = 0
    const { scene, look } = this
    if (!scene || !this.width) return
    const calm = this.calm.matches
    const dt = Math.min((now - this.last) / 1000, 0.05)
    this.last = now
    const follow = (rate: number) => (calm ? 1 : 1 - Math.exp(-dt * rate))

    const goal = this.walk()
    if (goal.chapter === -1 && this.preview >= 0) {
      let turn = BEARINGS[this.preview] - OPENING
      if (turn > 180) turn -= 360
      goal.view.bearing += turn
      goal.view.tilt += 6
      goal.active = goal.active.map((_, i) => (i === this.preview ? 1 : 0.1))
    }
    if (!this.drag) {
      this.turn.bearing = mix(this.turn.bearing, 0, follow(2.4))
      this.turn.tilt = mix(this.turn.tilt, 0, follow(2.4))
    }
    goal.view.bearing += this.turn.bearing + (calm ? 0 : this.lean.x * -3)
    goal.view.tilt += this.turn.tilt + (calm ? 0 : this.lean.y * 1.5)

    // Opening move: swing in while the trails draw themselves
    const intro = calm ? 1 : clamp((now - this.started) / 2000, 0, 1)
    const settle = 1 - (1 - intro) ** 4
    goal.view.bearing -= (1 - settle) * 42
    goal.view.distance += (1 - settle) * 0.9

    const speed = intro < 1 ? 1 : follow(this.drag ? 22 : this.preview >= 0 ? 4.5 : 9)
    const was = look.view
    look.view = blend(was, goal.view, speed)
    const fade = follow(8)
    let left = Math.abs(goal.view.bearing - look.view.bearing) + Math.abs(goal.view.tilt - look.view.tilt)
    left += Math.abs(goal.view.distance - look.view.distance) * 40
    left += Math.hypot(...goal.view.target.map((v, i) => v - look.view.target[i])) * 60
    left += Math.abs(goal.view.shiftX - look.view.shiftX) * 60
    look.active = look.active.map((v, i) => {
      left += Math.abs(goal.active[i] - v)
      return mix(v, goal.active[i], fade)
    })
    look.drawn = look.drawn.map(() => (calm ? 1 : ease(clamp(intro * 1.6 - 0.6, 0, 1))))
    look.night = mix(look.night, this.night ? 1 : 0, follow(7))
    left += Math.abs((this.night ? 1 : 0) - look.night)
    const lamp = this.lamp || goal.chapter === ABOUT ? 1 : 0
    look.lamp = mix(look.lamp, lamp, follow(7))
    left += Math.abs(lamp - look.lamp)
    look.picked = this.picked
    look.group = goal.chapter >= 0 ? this.group : -1

    if (goal.chapter !== this.chapter) {
      this.chapter = goal.chapter
      this.group = -1
      this.options.onChapter(goal.chapter)
    }

    scene.draw(look)
    this.placePins()
    for (const title of this.options.titles()) {
      if (!title) continue
      title.style.transform = calm ? "" : `translate3d(0, ${Math.max(window.scrollY, 0) * 0.45}px, 0)`
    }

    if (left > 0.02 || intro < 1 || this.drag || Math.abs(this.turn.bearing) > 0.05) {
      this.raf = requestAnimationFrame(this.tick)
    }
  }

  private placePins() {
    for (const pin of this.options.pins()) {
      this.place(pin.element, pin, pin.valley === this.chapter || pin.also === this.chapter)
      if (pin.tall && this.scene) {
        const { scene } = this
        const tall = scene.project(scene.above(pin.x, pin.z, 0)).y - scene.project(scene.above(pin.x, pin.z, pin.lift)).y
        pin.element.style.setProperty("--tall", `${tall.toFixed(1)}px`)
      }
    }
    const flag = this.options.flag()
    if (flag && this.terrain) {
      const [x, z] = this.terrain.summit
      this.place(flag, { x, z, lift: 0 }, true)
    }
  }

  private place(element: HTMLElement, { x, z, lift }: Pick<Pinned, "x" | "z" | "lift">, wanted: boolean) {
    const { scene } = this
    if (!scene) return
    const at = scene.project(scene.above(x, z, lift))
    const inside = at.x > 8 && at.x < this.width - 8 && at.y > 40 && at.y < this.height - 20
    element.style.transform = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0)`
    element.toggleAttribute("data-shown", wanted && inside && !at.hidden)
  }

  private spotUnder(event: PointerEvent): number {
    const box = this.canvas.getBoundingClientRect()
    const reach = event.pointerType === "touch" ? 26 : 16
    return (
      this.scene?.pick(
        event.clientX - box.left,
        event.clientY - box.top,
        reach,
        (i) => this.chapter === -1 || this.places[i].valley === this.chapter,
      ) ?? -1
    )
  }

  private show(index: number) {
    if (index === this.picked) return
    this.picked = index
    this.canvas.style.cursor = index >= 0 ? "pointer" : ""
    this.options.onPick(this.places[index] ?? null)
    this.wake()
  }

  private press = (event: PointerEvent) => {
    if (event.button !== 0) return
    this.drag = { x: event.clientX, y: event.clientY, moved: 0, id: event.pointerId }
    this.canvas.setPointerCapture(event.pointerId)
    this.canvas.dataset.dragging = "true"
  }

  private move = (event: PointerEvent) => {
    if (this.drag) {
      const dx = event.clientX - this.drag.x
      const dy = event.clientY - this.drag.y
      this.drag.x = event.clientX
      this.drag.y = event.clientY
      this.drag.moved += Math.abs(dx) + Math.abs(dy)
      this.turn.bearing = clamp(this.turn.bearing - dx * 0.22, -130, 130)
      this.turn.tilt = clamp(this.turn.tilt + dy * 0.09, -8, 22)
      if (this.drag.moved > 6) this.show(-1)
    } else if (event.pointerType === "mouse") {
      this.lean.x = (event.clientX / window.innerWidth) * 2 - 1
      this.lean.y = (event.clientY / window.innerHeight) * 2 - 1
      this.show(this.spotUnder(event))
    }
    this.wake()
  }

  private release = (event: PointerEvent) => {
    const drag = this.drag
    this.drag = null
    delete this.canvas.dataset.dragging
    this.wake()
    if (event.type !== "pointerup" || !drag || drag.moved > 6) return
    const index = this.spotUnder(event)
    // A finger cannot hover, so the first tap shows the page name and the second opens it
    if (event.pointerType === "touch" && index !== this.picked) this.show(index)
    else if (index >= 0) this.options.onOpen(this.places[index])
  }

  private leave = (event: PointerEvent) => {
    // Lifting a finger also counts as leaving, and must not undo the tap
    if (!this.drag && event.pointerType === "mouse") this.show(-1)
  }
}
