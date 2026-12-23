import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent, type JSX, type KeyboardEvent } from "react"
import clsx from "clsx"
import shared from "../Playground/styles.module.css"
import { headId, run, type Repo, type Result } from "./engine"
import { describe, draw } from "./layout"
import { missions, type Mission } from "./missions"
import styles from "./styles.module.css"

const spot = (x: number, y: number): CSSProperties => ({ transform: `translate(${x}px, ${y}px)` })

function Graph({ repo }: { repo: Repo }): JSX.Element {
  const { width, height, dots, lines, labels } = draw(repo)
  const box = useRef<HTMLDivElement>(null)
  const here = dots.find((dot) => dot.id === headId(repo))!.x

  // Keep the commit you're on in view when the history gets wide
  useEffect(() => {
    const view = box.current
    if (view) view.scrollLeft = here - view.clientWidth * 0.65
  }, [here])

  return (
    <div className={styles.view} ref={box} role="group" aria-label="Commit Graph" tabIndex={0}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={describe(repo)}>
        {lines.map((line) => (
          <path key={line.key} d={line.d} className={clsx(styles.line, line.lost && styles.lost)} />
        ))}
        {labels.map((label) => (
          <path key={label.text} className={styles.stem} style={spot(label.x, label.y)} d={`M0 0 V${label.stem}`} />
        ))}
        {dots.map((dot) => (
          <g key={dot.id} className={clsx(styles.dot, styles[dot.kind])} style={spot(dot.x, dot.y)}>
            <title>{`${dot.id}: ${dot.message}`}</title>
            <g className={styles.pop}>
              <circle r="19" />
              <text y="5">{dot.id}</text>
            </g>
          </g>
        ))}
        {labels.map((label) => (
          <g key={label.text} className={clsx(styles.label, styles[label.kind])} style={spot(label.x, label.y)}>
            <rect x={-label.width / 2} y="-11" width={label.width} height="22" rx="11" />
            <text y="4.5">{label.text}</text>
          </g>
        ))}
      </svg>
    </div>
  )
}

/** An empty circle until the goal is reached. Both are the same size, so the tabs never wrap differently. */
const Mark = ({ done }: { done: boolean }): JSX.Element =>
  done ? (
    <svg className={styles.mark} viewBox="0 0 24 24" role="img" aria-label="Done:">
      <path d="M5 13l4.5 4.5L19 7" />
    </svg>
  ) : (
    <svg className={styles.mark} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
    </svg>
  )

/**
 * A small Git to practise in: run real commands and watch the commits and branch labels move.
 * `goals` picks missions from missions.ts, such as `goals={["merge", "rebase"]}`.
 */
export default function GitPlayground({ goals, title }: { goals: (keyof typeof missions)[]; title: string }): JSX.Element {
  const [at, setAt] = useState(0)
  const [won, setWon] = useState<string[]>([])
  const mission: Mission = missions[goals[at]]
  const [past, setPast] = useState<Repo[]>([mission.start])
  const [last, setLast] = useState<(Omit<Result, "repo"> & { line: string }) | null>(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const [text, setText] = useState("")
  const typed = useRef<string[]>([])
  const recall = useRef(0)
  const tabs = useRef<HTMLDivElement>(null)
  const answer = useRef<HTMLDivElement>(null)
  const inputId = useId()
  const repo = past[past.length - 1]
  const finished = mission.done(repo)
  const next = goals.findIndex((goal, i) => i !== at && !won.includes(goal))

  // On a phone the answer can end up below the screen
  useEffect(() => {
    if (!last) return
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    answer.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" })
  }, [last])

  const open = (index: number): void => {
    setAt(index)
    setPast([missions[goals[index]].start])
    setLast(null)
    setShowAnswer(false)
    setText("")
  }

  const go = (line: string): void => {
    const result = run(repo, line)
    // Undo should only go back through commands that did something
    if (JSON.stringify(result.repo) !== JSON.stringify(repo)) setPast([...past, result.repo])
    setLast({ line, ok: result.ok, note: result.note, output: result.output })
    if (mission.done(result.repo) && !won.includes(goals[at])) setWon([...won, goals[at]])
  }

  const submit = (event: FormEvent): void => {
    event.preventDefault()
    const line = text.trim()
    if (!line) return
    typed.current.push(line)
    recall.current = typed.current.length
    setText("")
    go(line)
  }

  /** The up and down arrows bring back earlier commands, as in a real terminal */
  const onKeyDown = (event: KeyboardEvent): void => {
    const step = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0
    if (!step || !typed.current.length) return
    event.preventDefault()
    recall.current = Math.min(typed.current.length, Math.max(0, recall.current + step))
    setText(typed.current[recall.current] ?? "")
  }

  return (
    <section className={shared.panel} aria-label={title}>
      <div className={shared.chips} role="group" aria-label="Goals" ref={tabs}>
        {goals.map((goal, i) => (
          <button key={goal} type="button" aria-pressed={i === at} onClick={() => open(i)}>
            <Mark done={won.includes(goal)} />
            {missions[goal].name}
          </button>
        ))}
      </div>
      <p>
        <strong>Goal:</strong> {mission.goal}
      </p>

      <Graph key={goals[at]} repo={repo} />

      <div className={clsx(shared.chips, styles.commands)} role="group" aria-label="Commands to try">
        {mission.buttons.map((line) => (
          <button key={line} type="button" onClick={() => go(line)}>
            {line}
          </button>
        ))}
      </div>
      <form className={styles.prompt} onSubmit={submit}>
        <label htmlFor={inputId}>Or type one</label>
        <input
          id={inputId}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder="git status"
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
        />
        <button type="submit">Run</button>
      </form>

      <div className={styles.tools}>
        <button
          type="button"
          aria-disabled={past.length === 1}
          onClick={() => {
            if (past.length === 1) return
            setPast(past.slice(0, -1))
            setLast({ line: "Undo", ok: true, note: "You're back to where you were one step ago." })
          }}
        >
          Undo
        </button>
        <button type="button" onClick={() => open(at)}>
          Start Again
        </button>
        <button type="button" aria-expanded={showAnswer} onClick={() => setShowAnswer(!showAnswer)}>
          {showAnswer ? "Hide the Answer" : "Show the Answer"}
        </button>
      </div>
      {showAnswer && <pre className={styles.output}>{mission.answer.join("\n")}</pre>}
      <div className={styles.answer} aria-live="polite" ref={answer}>
        {last ? (
          <>
            <p className={styles.ran}>
              <code>{last.line}</code>
              {!last.ok && <span> didn't go through</span>}
            </p>
            <p>{last.note}</p>
            {last.output && <pre className={styles.output}>{last.output.join("\n")}</pre>}
          </>
        ) : (
          <p>Press a button or type a command, and this line tells you what Git did.</p>
        )}
        {finished && (
          <p className={styles.won}>
            <strong>Goal reached.</strong> {mission.won}
          </p>
        )}
      </div>
      {finished && next >= 0 && (
        <button
          type="button"
          className={styles.next}
          onClick={() => {
            open(next)
            // This button is about to go away, and the new goal is up there
            tabs.current?.querySelectorAll("button")[next].focus()
          }}
        >
          Next Goal: {missions[goals[next]].name}
        </button>
      )}
      <p className={shared.small}>
        The yellow label is the branch you're on, and solid circles are its history. A dashed circle is a commit that no
        label leads to.
      </p>
    </section>
  )
}
