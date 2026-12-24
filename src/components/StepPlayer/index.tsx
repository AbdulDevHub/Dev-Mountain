import { useEffect, useRef, useState, type JSX, type KeyboardEvent, type ReactNode } from "react"
import CodeBlock from "@theme/CodeBlock"
import styles from "./styles.module.css"

/** One moment in an algorithm: what just happened, and which line of code (from 1) did it. */
export type Frame = { text: string; line: number }

/**
 * Walks through frames one at a time, with the matching line of code lit up. It plays by itself once it is on screen,
 * unless the reader asked for less motion, and stops at the last frame.
 * `draw` turns the current frame into a picture. Left and right arrow keys work inside the player.
 * Memoize `frames`: passing a new list starts again from the first step.
 */
export default function StepPlayer<F extends Frame>({
  title,
  code,
  language,
  frames,
  draw,
  legend,
  extraControl,
}: {
  title: string
  code: string
  language: string
  frames: F[]
  draw: (frame: F) => ReactNode
  legend?: ReactNode
  extraControl?: ReactNode
}): JSX.Element {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [shownFrames, setShownFrames] = useState(frames)
  const [inView, setInView] = useState(false)
  const box = useRef<HTMLElement>(null)
  const last = frames.length - 1
  const frame = frames[Math.min(step, last)]

  // Reset here rather than with a `key`, so keyboard focus stays on the button that was pressed.
  if (shownFrames !== frames) {
    setShownFrames(frames)
    setStep(0)
    setPlaying(false)
  }

  useEffect(() => {
    if (!box.current) return undefined
    let first = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Half of it is showing, or it fills half of a small screen
        const screen = entry.rootBounds?.height ?? Infinity
        const seen = entry.intersectionRatio >= 0.5 || entry.intersectionRect.height >= screen / 2
        setInView(seen)
        if (seen && first) {
          first = false
          setPlaying(true)
        }
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5] },
    )
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!playing || !inView) return undefined
    if (step >= last) {
      setPlaying(false)
      return undefined
    }
    const timer = setTimeout(() => setStep(step + 1), 2600)
    return () => clearTimeout(timer)
  }, [playing, inView, step, last])

  const go = (target: number): void => {
    setPlaying(false)
    setStep(Math.min(last, Math.max(0, target)))
  }

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key === "ArrowRight") go(step + 1)
    else if (event.key === "ArrowLeft") go(step - 1)
    else return
    event.preventDefault()
  }

  const togglePlay = (): void => {
    if (!playing && step === last) setStep(0)
    setPlaying(!playing)
  }

  return (
    <section ref={box} className={styles.player} aria-label={title} onKeyDown={onKeyDown}>
      <div className={styles.stage}>
        <div className={styles.picture}>
          {draw(frame)}
          {legend && <p className={styles.legend}>{legend}</p>}
          <p className={styles.text} aria-live={playing ? "off" : "polite"}>
            {frame.text}
          </p>
        </div>
        <div className={styles.code}>
          <CodeBlock language={language} metastring={`{${frame.line}}`}>
            {code}
          </CodeBlock>
        </div>
      </div>
      <div className={styles.controls}>
        {/* aria-disabled keeps keyboard focus on the button at the first and last step */}
        <button type="button" aria-disabled={step === 0} onClick={() => go(step - 1)}>
          Back
        </button>
        <button
          type="button"
          className={styles.primary}
          aria-disabled={step === last}
          onClick={() => go(step + 1)}
        >
          Next
        </button>
        <button type="button" onClick={togglePlay}>
          {playing ? "Pause" : "Play"}
        </button>
        <button type="button" aria-disabled={step === 0} onClick={() => go(0)}>
          Restart
        </button>
        {extraControl}
        <span className={styles.count}>
          Step {step + 1} of {frames.length}
        </span>
      </div>
    </section>
  )
}
