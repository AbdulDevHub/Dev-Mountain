import type { CSSProperties, JSX } from "react"
import clsx from "clsx"
import { useFilm } from "../Diagrams/useFilm"
import { films, type Film, type Picture } from "./films"
import styles from "./styles.module.css"

const COLUMN = 60
const EDGE = 54
const spot = (x: number, y: number): CSSProperties => ({ transform: `translate(${x}px, ${y}px)` })

/** What the picture looks like before the first step, and after each one */
function frames(film: Film): Picture[] {
  const all: Picture[] = [{ ...film.start, lost: [] }]
  for (const step of film.steps) {
    const now = all[all.length - 1]
    all.push({
      commits: { ...now.commits, ...step.commits },
      labels: { ...now.labels, ...step.labels },
      here: step.here ?? now.here,
      lost: step.lost ?? now.lost,
    })
  }
  return all
}

function Graph({ all, at }: { all: Picture[]; at: number }): JSX.Element {
  const { commits, labels, here, lost } = all[at]
  // Every frame gets the same space, so nothing on the page moves
  const spots = all.flatMap((frame) => Object.values(frame.commits))
  const width = EDGE * 2 + Math.max(...spots.map(([column]) => column)) * COLUMN
  const bottom = spots.some(([, row]) => row > 0) ? 116 : 28
  const place = ([column, row]: Picture["commits"][string]): [number, number] => [EDGE + column * COLUMN, bottom - row * 66]
  // Labels that would touch go under each other
  const placed: { name: string; x: number; y: number; half: number }[] = []
  for (const [name, id] of Object.entries(labels)) {
    const [x, dot] = place(commits[id])
    const half = name.length * 4 + 9
    let y = commits[id][1] > 0 ? dot - 33 : dot + 32
    while (placed.some((other) => other.y === y && Math.abs(other.x - x) < other.half + half + 4)) y += 23
    placed.push({ name, x, y, half })
  }

  return (
    <svg className={styles.graph} style={{ maxWidth: width * 1.15 }} viewBox={`0 0 ${width} ${bottom + 66}`} aria-hidden="true">
      {Object.entries(commits).flatMap(([id, [column, row, ...parents]]) =>
        parents.map((parent) => {
          const [ax, ay] = place(commits[parent])
          const [bx, by] = place([column, row])
          // A line that changes rows bends beside the bottom row, where the lines meet
          const [c, d] = by <= ay ? [ax, ax + COLUMN] : [bx - COLUMN, bx]
          const route = `M${ax} ${ay} L${c} ${ay} C${(c + d) / 2} ${ay} ${(c + d) / 2} ${by} ${d} ${by} L${bx} ${by}`
          // A line that changes is a new one, so it fades in after the commits have moved
          return (
            <path
              key={route + lost.includes(id)}
              className={clsx(styles.line, lost.includes(id) && styles.gone)}
              d={route}
            />
          )
        }),
      )}
      {Object.entries(commits).map(([id, at]) => (
        <g
          key={id}
          className={clsx(styles.commit, /^\d/.test(id) && styles.yours, lost.includes(id) && styles.gone)}
          style={spot(...place(at))}
        >
          <g className={styles.pop}>
            <circle r="18" />
            <text y="5">{id}</text>
          </g>
        </g>
      ))}
      {placed.map(({ name, x, y, half }) => (
        <g key={name} className={clsx(styles.label, name === here && styles.here)} style={spot(x, y)}>
          <rect x={-half} y="-10" width={half * 2} height="20" rx="10" />
          <text y="4.5">{name}</text>
        </g>
      ))}
    </svg>
  )
}

/**
 * A Git picture that plays by itself, with every step written next to it. Two films play side by side.
 * The films are in films.ts: `<GitFilm films={["merge", "rebase"]} caption="..." />`
 */
export default function GitFilm({ films: names, caption }: { films: (keyof typeof films)[]; caption: string }): JSX.Element {
  const shown = names.map((name): Film => films[name])
  const { box, at, started, button } = useFilm(Math.max(...shown.map((film) => film.steps.length)))

  return (
    <figure className={styles.figure} ref={box}>
      <div className={clsx(styles.films, shown.length > 1 && styles.pair)}>
        {shown.map((film) => {
          const now = Math.min(at, film.steps.length)
          return (
            <div key={film.title} className={styles.film}>
              <p className={styles.title}>{film.title}</p>
              <Graph all={frames(film)} at={now} />
              <ol className={styles.steps}>
                {film.steps.map((step, i) => (
                  <li key={i} className={started && now === i + 1 ? styles.now : undefined}>
                    <code>{step.run}</code>
                    <span>{step.say}</span>
                  </li>
                ))}
              </ol>
            </div>
          )
        })}
      </div>
      <figcaption className={styles.caption}>
        <span>{caption}</span>
        {button}
      </figcaption>
    </figure>
  )
}
