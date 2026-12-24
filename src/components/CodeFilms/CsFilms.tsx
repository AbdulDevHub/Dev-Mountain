import type { JSX } from "react"
import clsx from "clsx"
import Film, { type Part } from "../Film"
import styles from "./styles.module.css"

const searches = [
  { pattern: "\\d{4}-\\d{2}-\\d{2}", text: "From 2026-07-16 to 2026-12-22", say: "Four digits, a dash, two digits, a dash, two digits." },
  { pattern: "\\bcat\\b", text: "My cat likes category five", say: "The word edges stop it from finding the cat in category." },
  { pattern: "<.+>", text: "<a><b> and <c>", say: "Greedy, so it runs all the way to the very last >." },
  { pattern: "<.+?>", text: "<a><b> and <c>", say: "The ? makes it lazy, so it stops at the first > each time." },
]

/** The text with everything the pattern found marked. */
function found(text: string, pattern: string): JSX.Element[] {
  const pieces: JSX.Element[] = []
  let at = 0
  for (const match of text.matchAll(new RegExp(pattern, "g"))) {
    pieces.push(<span key={at}>{text.slice(at, match.index)}</span>, <mark key={`m${at}`}>{match[0]}</mark>)
    at = match.index + match[0].length
  }
  return [...pieces, <span key="end">{text.slice(at)}</span>]
}

/** Four patterns, and what each one finds. */
export function RegexFilm(): JSX.Element {
  return (
    <Film
      caption="Yellow is what the pattern found."
      parts={[
        {
          title: "Four Patterns, and What They Find",
          steps: searches.map(({ pattern, say }) => ({ run: `/${pattern}/g`, say })),
          picture: (at) => (
            <ul className={styles.found} aria-hidden="true">
              {searches.map(({ pattern, text }, i) => (
                <li key={pattern}>{i < at ? found(text, pattern) : text}</li>
              ))}
            </ul>
          ),
        },
      ]}
    />
  )
}

const dots: Record<string, [number, number]> = { A: [110, 20], B: [60, 75], C: [170, 75], D: [28, 130], E: [92, 130], F: [170, 130] }
const lines = ["AB", "AC", "BD", "BE", "CF"]

/** One way of walking the graph: which place comes next, and what is waiting after it. */
function walk(title: string, visits: [place: string, waiting: string][]): Part {
  return {
    title,
    steps: visits.map(([place, waiting]) => ({ run: `visit ${place}`, say: waiting ? `Waiting: ${waiting}` : "Nothing is waiting, so it's done." })),
    picture: (at) => (
      <svg viewBox="0 0 200 152" className={styles.graph} aria-hidden="true">
        {lines.map(([a, b]) => (
          <line key={a + b} x1={dots[a][0]} y1={dots[a][1]} x2={dots[b][0]} y2={dots[b][1]} />
        ))}
        {Object.entries(dots).map(([name, [x, y]]) => {
          const turn = visits.findIndex(([place]) => place === name) + 1
          return (
            <g key={name} className={clsx(turn < at && styles.been, turn === at && styles.now)}>
              <circle cx={x} cy={y} r={15} />
              <text x={x} y={y}>
                {name}
              </text>
            </g>
          )
        })}
      </svg>
    ),
  }
}

/** BFS and DFS on the same graph, in time with each other. */
export function SearchFilm(): JSX.Element {
  return (
    <Film
      caption="Both reach every place. BFS goes ring by ring, and DFS goes to the bottom first."
      parts={[
        walk("BFS: Oldest First", [["A", "B, C"], ["B", "C, D, E"], ["C", "D, E, F"], ["D", "E, F"], ["E", "F"], ["F", ""]]),
        walk("DFS: Newest First", [["A", "B, C"], ["B", "D, E, C"], ["D", "E, C"], ["E", "C"], ["C", "F"], ["F", ""]]),
      ]}
    />
  )
}
