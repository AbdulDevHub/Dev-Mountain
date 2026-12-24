import { useEffect, useRef, type JSX } from "react"
import clsx from "clsx"
import Film from "../Film"
import { stages, trips } from "../Playground/RequestTrip"
import { eases, positions, startTimes, type Ease } from "./ease"
import { drawBox } from "./scene"
import styles from "./styles.module.css"

const actions = [
  { type: "(nothing sent yet)", value: 0 },
  { type: "counter/increment", value: 1 },
  { type: "counter/addBy 5", value: 6 },
  { type: "counter/addBy 5", value: 11 },
  { type: "counter/reset", value: 0 },
]

/** Redux: actions go in, and the store works out the next state. */
export function StoreFilm(): JSX.Element {
  return (
    <Film
      caption="The list of actions explains how the app got here. Redux DevTools shows you this same list."
      parts={[
        {
          title: "Four Actions, One Store",
          steps: [
            { run: "dispatch(increment())", say: "The reducer takes the old value, 0, and gives back 1." },
            { run: "dispatch(addBy(5))", say: "The 5 travels with the action. It's called the payload." },
            { run: "dispatch(addBy(5))", say: "The same action again, but the old value was 6, so now it's 11." },
            { run: "dispatch(reset())", say: "The reducer gives back the starting value." },
          ],
          picture: (at) => (
            <div className={styles.store} aria-hidden="true">
              <p>counter.value</p>
              <strong>{actions[at].value}</strong>
              <p>Actions So Far</p>
              <ol>
                {actions.slice(1).map((action, i) => (
                  <li key={i} className={clsx(i + 1 === at && styles.now, i + 1 > at && styles.hidden)}>
                    <span>{action.type}</span>
                    <span>{action.value}</span>
                  </li>
                ))}
              </ol>
            </div>
          ),
        },
      ]}
    />
  )
}

/** Four requests, and how far each one gets through a NestJS app. */
export function RequestFilm(): JSX.Element {
  return (
    <Film
      caption="A red box is where the request was stopped. Dashed boxes never ran."
      parts={[
        {
          title: "Four Requests, and How Far They Get",
          steps: trips.map(({ label, send, result }) => ({ run: `${label}: ${send}`, say: result })),
          picture: (at) => {
            const stop = at === 0 ? -1 : trips[at - 1].stop
            return (
              <ol className={styles.stages} aria-hidden="true">
                {stages.map(({ name, job }, i) => (
                  <li key={name} className={clsx(stop >= 0 && i === stop && styles.stop, stop >= 0 && i > stop && styles.skipped)}>
                    <span>{name}</span>
                    <span>{job}</span>
                  </li>
                ))}
              </ol>
            )
          },
        },
      ]}
    />
  )
}

const easeSteps: { ease: Ease; say: string }[] = [
  { ease: "power2.out", say: "Starts fast, then settles. Good for things arriving." },
  { ease: "power2.in", say: "Starts slow, then speeds away. Good for things leaving." },
  { ease: "power2.inOut", say: "Slow, fast, slow. Good for moving from one place to another." },
  { ease: "back.out(1.7)", say: "Goes a little too far, then comes back. Playful." },
  { ease: "bounce.out", say: "Lands like a dropped ball." },
]
const ticks = Array.from({ length: 101 }, (_, i) => i / 100)

function Balls({ at }: { at: number }): JSX.Element {
  const steady = useRef<HTMLSpanElement>(null)
  const eased = useRef<HTMLSpanElement>(null)
  const shown = useRef(at)
  const ease = at === 0 ? "none" : easeSteps[at - 1].ease

  useEffect(() => {
    // The first picture stands still, so nothing moves until the film does.
    if (shown.current === at) return
    shown.current = at
    const run = (ball: HTMLSpanElement | null, how: Ease): void => {
      ball?.getAnimations().forEach((animation) => animation.cancel())
      ball?.animate(
        ticks.map((t) => ({ left: `${eases[how](t) * 72}%` })),
        { duration: 1500, fill: "forwards" },
      )
    }
    run(steady.current, "none")
    run(eased.current, ease)
  }, [at, ease])

  return (
    <div className={styles.race} aria-hidden="true">
      <p>none (steady speed)</p>
      <div>
        <span ref={steady} />
      </div>
      <p>{ease}</p>
      <div>
        <span ref={eased} className={styles.eased} />
      </div>
    </div>
  )
}

/** GSAP: the same distance in the same time, with a different feel. */
export function EaseFilm(): JSX.Element {
  return (
    <Film
      caption="Both balls always leave together and arrive together."
      parts={[
        {
          title: "Steady Speed Against Each Ease",
          steps: easeSteps.map(({ ease, say }) => ({ run: `ease: "${ease}"`, say })),
          picture: (at) => <Balls at={at} />,
        },
      ]}
    />
  )
}

const total = 1.8

/** GSAP: where the second tween starts, for each position you can write. */
export function TimelineFilm(): JSX.Element {
  return (
    <Film
      caption="Each bar lasts half a second. Only the subtitle's position changes, and the button follows whatever ends last."
      parts={[
        {
          title: "When Does the Subtitle Start?",
          steps: [
            { run: "(nothing)", say: "It waits for the title to finish." },
            { run: '"-=0.3"', say: "It starts 0.3 seconds before the end, so the two overlap. This usually looks best." },
            { run: '"<"', say: "It starts at the same moment as the title." },
            { run: '"+=0.2"', say: "There's a pause of 0.2 seconds first." },
          ],
          picture: (at) => {
            const starts = startTimes(positions[Math.max(0, at - 1)])
            return (
              <div className={styles.lanes} aria-hidden="true">
                {["title", "subtitle", "button"].map((name, i) => (
                  <div key={name}>
                    <p>{name}</p>
                    <div>
                      <span
                        className={clsx(i === 1 && styles.now)}
                        style={{ left: `${(starts[i] / total) * 100}%`, width: `${(0.5 / total) * 100}%` }}
                      >
                        {starts[i].toFixed(1)}s
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )
          },
        },
      ]}
    />
  )
}

const shots = [
  { lit: false, distance: 7, fov: 50, turn: 35 },
  { lit: false, distance: 7, fov: 50, turn: 35 },
  { lit: true, distance: 7, fov: 50, turn: 35 },
  { lit: true, distance: 7, fov: 50, turn: 65 },
  { lit: true, distance: 4.5, fov: 50, turn: 65 },
  { lit: true, distance: 4.5, fov: 80, turn: 65 },
]

/** Three.js: a box, then a light, a turn, and two ways to change what the camera sees. */
export function SceneFilm(): JSX.Element {
  return (
    <Film
      caption="Each step keeps the changes before it."
      parts={[
        {
          title: "One Box, Five Steps",
          steps: [
            { run: "scene.add(cube)", say: "The box is there, but it's pure black because there's no light." },
            { run: "scene.add(sun)", say: "Light hits each side differently, so now it looks solid." },
            { run: "cube.rotation.y += 0.5", say: "Do a little of this in every frame, and the box spins." },
            { run: "camera.position.z = 4.5", say: "The camera moves closer, so the box looks bigger." },
            { run: "camera.fov = 80", say: "A wider view fits more in, so everything looks smaller. Call updateProjectionMatrix() after it." },
          ],
          picture: (at) => {
            const { lit, distance, fov, turn } = shots[at]
            return (
              <svg viewBox="-1.2 -1 2.4 2" className={styles.shot} aria-hidden="true">
                {drawBox(turn, distance, fov).map((side, i) => {
                  const colour = `color-mix(in srgb, #3fb27f ${lit ? 25 + side.lit * 75 : 0}%, black)`
                  return (
                    <polygon
                      key={i}
                      points={side.points.map(([x, y]) => `${x},${-y}`).join(" ")}
                      fill={colour}
                      stroke={colour}
                      strokeWidth={0.004}
                    />
                  )
                })}
              </svg>
            )
          },
        },
      ]}
    />
  )
}
