import { useEffect, useRef, useState, type JSX, type RefObject } from "react"
import styles from "./styles.module.css"

type Film = { box: RefObject<HTMLElement | null>; at: number; started: boolean; button: JSX.Element }

/**
 * The clock behind pictures that play by themselves. It runs while the picture is on screen, stops at the last
 * frame for a while, and starts over. With reduced motion it waits for the Play button.
 * Until it starts, `at` is the last frame, so the finished picture is there without JavaScript too.
 */
export function useFilm(last: number, enabled = true): Film {
  const box = useRef<HTMLElement>(null)
  const [at, setAt] = useState(last)
  const [started, setStarted] = useState(false)
  const [wanted, setWanted] = useState(false)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    if (!enabled || !box.current) return
    let first = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.intersectionRatio >= 0.35)
        if (entry.isIntersecting && first) {
          first = false
          setAt(0)
          setStarted(true)
          setWanted(true)
        }
      },
      { threshold: [0, 0.35] },
    )
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [enabled])

  useEffect(() => {
    if (!wanted || !inView) return
    const timer = setTimeout(() => setAt(at === last ? 0 : at + 1), at === last ? 5000 : at === 0 ? 1800 : 2600)
    return () => clearTimeout(timer)
  }, [wanted, inView, at, last])

  const button = (
    <button
      type="button"
      className={styles.play}
      onClick={() => {
        if (!wanted && at === last) setAt(0)
        setStarted(true)
        setWanted(!wanted)
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={wanted ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5l11 7-11 7z"} />
      </svg>
      {wanted ? "Pause" : "Play"}
    </button>
  )
  return { box, at, started, button }
}
