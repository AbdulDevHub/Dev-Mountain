import { useRef, useState, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import { eases, type Ease } from "./ease"
import styles from "./styles.module.css"

const feel: Record<Exclude<Ease, "none">, string> = {
  "power2.out": "Starts fast, then settles. Good for things arriving.",
  "power2.in": "Starts slow, then speeds away. Good for things leaving.",
  "power2.inOut": "Slow, fast, slow. Good for moving from one place to another.",
  "back.out(1.7)": "Goes a little too far, then comes back. Playful.",
  "elastic.out": "Wobbles like a spring. Use it rarely.",
  "bounce.out": "Lands like a dropped ball.",
}

const names = Object.keys(feel) as (keyof typeof feel)[]
const steps = Array.from({ length: 101 }, (_, i) => i / 100)

/** Two balls race over the same distance in the same time: one steady, one with the chosen ease. */
export default function EaseDemo(): JSX.Element {
  const [name, setName] = useState<keyof typeof feel>("power2.out")
  const steady = useRef<HTMLSpanElement>(null)
  const eased = useRef<HTMLSpanElement>(null)

  const play = (choice: Ease): void => {
    const run = (ball: HTMLSpanElement | null, ease: Ease): void => {
      ball?.getAnimations().forEach((animation) => animation.cancel())
      ball?.animate(
        steps.map((t) => ({ left: `${eases[ease](t) * 70}%` })),
        { duration: 1500, fill: "forwards" }
      )
    }
    run(steady.current, "none")
    run(eased.current, choice)
  }

  // The drawing leaves room above 1, because some curves overshoot.
  const path = (ease: Ease): string =>
    steps.map((t) => `${t * 100},${110 - eases[ease](t) * 80}`).join(" ")

  return (
    <section className={styles.panel} aria-label="Compare Eases">
      <div className={styles.chips}>
        {names.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === name}
            onClick={() => {
              setName(option)
              play(option)
            }}
          >
            {option}
          </button>
        ))}
      </div>
      <div className={styles.fields}>
        <div>
          {(["none", name] as Ease[]).map((ease, i) => (
            <div key={i}>
              <p className={styles.small}>{ease}</p>
              <div className={styles.track} aria-hidden="true">
                <span ref={i ? eased : steady} className={i ? styles.ball : styles.ballPlain} />
              </div>
            </div>
          ))}
        </div>
        <svg viewBox="0 0 100 120" className={styles.curve} aria-hidden="true">
          <polyline points={path("none")} className={styles.curvePlain} />
          <polyline points={path(name)} className={styles.curveLine} />
        </svg>
      </div>
      <div className={styles.chips}>
        <button type="button" onClick={() => play(name)}>
          Play Again
        </button>
      </div>
      <p className={styles.verdict} aria-live="polite">
        <strong>{name}:</strong> {feel[name]}
      </p>
      <CodeBlock language="js">{`gsap.to(".ball", { x: 300, duration: 1.5, ease: "${name}" });`}</CodeBlock>
    </section>
  )
}
