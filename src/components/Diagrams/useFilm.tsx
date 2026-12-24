import { useEffect, useRef, useState, type HTMLAttributes, type JSX, type RefObject } from "react"
import styles from "./styles.module.css"

type Film = {
  box: RefObject<HTMLElement | null>
  at: number
  started: boolean
  button: JSX.Element
  /** Goes on the list of steps */
  list: HTMLAttributes<HTMLElement>
  /** Goes on a step, with the frame it shows */
  step: (frame: number) => HTMLAttributes<HTMLElement>
}

/**
 * The clock behind pictures that play by themselves. It runs while the picture is on screen, stops at the last
 * frame for a while, and starts over. With reduced motion it waits for the Play button.
 * The reader never has to wait: pointing at a step shows it and holds it until the pointer leaves the list,
 * a tap or click stays there, and the arrow keys on the button go back and forward.
 * Until it starts, `at` is the last frame, so the finished picture is there without JavaScript too.
 */
export function useFilm(last: number, enabled = true): Film {
  const box = useRef<HTMLElement>(null)
  const [at, setAt] = useState(last)
  const [started, setStarted] = useState(false)
  const [wanted, setWanted] = useState(false)
  const [inView, setInView] = useState(false)
  const [held, setHeld] = useState(false)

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
    if (!wanted || !inView || held) return
    const timer = setTimeout(() => setAt(at === last ? 0 : at + 1), at === last ? 5000 : at === 0 ? 1800 : 2600)
    return () => clearTimeout(timer)
  }, [wanted, inView, held, at, last])

  const show = (frame: number): void => {
    setAt(frame)
    setStarted(true)
  }
  const list = { onPointerLeave: () => setHeld(false) }
  const step = (frame: number): HTMLAttributes<HTMLElement> => ({
    onPointerEnter: (event) => {
      if (event.pointerType === "touch") return
      show(frame)
      setHeld(true)
    },
    onClick: () => {
      show(frame)
      setWanted(false)
    },
  })

  const button = (
    <button
      type="button"
      className={styles.play}
      aria-keyshortcuts="ArrowLeft ArrowRight"
      onKeyDown={(event) => {
        const move = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0
        // Alt + arrow is the browser's Back and Forward
        if (!move || event.altKey || event.ctrlKey || event.metaKey) return
        event.preventDefault()
        show(Math.min(last, Math.max(0, at + move)))
        setWanted(false)
      }}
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
  return { box, at, started, button, list, step }
}
