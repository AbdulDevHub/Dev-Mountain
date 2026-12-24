import type { JSX } from "react"
import clsx from "clsx"
import { useFilm } from "../Diagrams/useFilm"
import styles from "./styles.module.css"

export type Part = {
  title: string
  /** What to type or what happens, and what it does */
  steps: { run: string; say: string }[]
  /** The picture after this many steps. Give every moment the same height, so the page never moves. */
  picture: (at: number) => JSX.Element
}

/**
 * Pictures that play by themselves, with every step written next to them. Two play side by side, in time.
 * GitFilm and ReactFilms are built on it.
 */
export default function Film({ parts, caption }: { parts: Part[]; caption: string }): JSX.Element {
  const { box, at, started, button, list, step: show } = useFilm(Math.max(...parts.map((part) => part.steps.length)))

  return (
    <figure className={styles.figure} ref={box}>
      <div className={clsx(styles.films, parts.length > 1 && styles.pair)}>
        {parts.map(({ title, steps, picture }) => {
          const now = Math.min(at, steps.length)
          return (
            <div key={title} className={styles.film}>
              <p className={styles.title}>{title}</p>
              <div className={styles.picture}>{picture(now)}</div>
              <ol className={styles.steps} {...list}>
                {steps.map((step, i) => (
                  <li key={i} className={started && now === i + 1 ? styles.now : undefined} {...show(i + 1)}>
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
