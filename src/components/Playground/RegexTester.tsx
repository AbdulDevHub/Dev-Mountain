import { useEffect, useState, type JSX } from "react"
import styles from "./styles.module.css"

type Result =
  | { kind: "matches"; spans: [number, number][] }
  | { kind: "error"; message: string }
  | { kind: "stuck" }

// The search runs in a separate worker, so a pattern that never finishes can be stopped
// instead of freezing the page.
const workerCode = `onmessage = ({ data }) => {
  try {
    const spans = [];
    for (const match of data.text.matchAll(new RegExp(data.pattern, data.flags))) {
      spans.push([match.index, match.index + match[0].length]);
      if (spans.length === 500) break;
    }
    postMessage({ kind: "matches", spans });
  } catch (error) {
    postMessage({ kind: "error", message: error.message });
  }
}`

const examples = [
  { name: "Dates", pattern: "\\d{4}-\\d{2}-\\d{2}", text: "Started 2026-07-16 and finished 2026-12-22." },
  { name: "Whole Word", pattern: "\\bcat\\b", text: "The cat sat near a category of cats." },
  { name: "Greedy", pattern: "<.+>", text: "<a><b> and <c>" },
  { name: "Lazy", pattern: "<.+?>", text: "<a><b> and <c>" },
  { name: "Email", pattern: "[^\\s@]+@[^\\s@]+\\.[^\\s@]+", text: "Write to sam@example.com or @sam." },
]

const flagNames = { i: "Ignore capitals", m: "^ and $ on every line", s: ". matches new lines" }
type Flag = keyof typeof flagNames

function status(result: Result | null, pattern: string): string {
  if (!pattern) return "Type a pattern to begin."
  if (!result) return "Searching..."
  if (result.kind === "stuck")
    return "Stopped after 1 second. This pattern has too many ways to try, which is the freezing trap."
  if (result.kind === "error") return `Not a finished pattern yet. ${result.message}`
  const { length } = result.spans
  if (length === 500) return "500 or more matches"
  return length === 0 ? "No matches" : `${length} match${length === 1 ? "" : "es"}`
}

/** Type a pattern and some text, and see every match highlighted. */
export default function RegexTester(): JSX.Element {
  const [pattern, setPattern] = useState(examples[0].pattern)
  const [text, setText] = useState(examples[0].text)
  const [flags, setFlags] = useState<Flag[]>([])
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    setResult(null)
    if (!pattern) return undefined
    const url = URL.createObjectURL(new Blob([workerCode], { type: "text/javascript" }))
    const worker = new Worker(url)
    const timer = setTimeout(() => {
      worker.terminate()
      setResult({ kind: "stuck" })
    }, 1000)
    worker.onmessage = ({ data }: MessageEvent<Result>) => {
      clearTimeout(timer)
      setResult(data)
    }
    worker.postMessage({ pattern, text, flags: `g${flags.join("")}` })
    return () => {
      clearTimeout(timer)
      worker.terminate()
      URL.revokeObjectURL(url)
    }
  }, [pattern, text, flags])

  const pieces: JSX.Element[] = []
  let at = 0
  if (result?.kind === "matches") {
    for (const [from, to] of result.spans) {
      if (to > text.length) break // left over from the previous text for one moment
      pieces.push(<span key={`text-${from}`}>{text.slice(at, from)}</span>)
      pieces.push(<mark key={`match-${from}`}>{text.slice(from, to)}</mark>)
      at = to
    }
  }

  return (
    <section className={styles.panel} aria-label="Regex Tester">
      <div className={styles.chips}>
        {examples.map((example) => (
          <button
            key={example.name}
            type="button"
            onClick={() => {
              setPattern(example.pattern)
              setText(example.text)
            }}
          >
            {example.name}
          </button>
        ))}
      </div>
      <label className={styles.field}>
        <span className={styles.question}>Pattern</span>
        <input
          type="text"
          className={styles.mono}
          value={pattern}
          maxLength={200}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          onChange={(event) => setPattern(event.target.value)}
        />
      </label>
      <label className={styles.field}>
        <span className={styles.question}>Text to Search</span>
        <textarea
          rows={2}
          value={text}
          maxLength={2000}
          spellCheck={false}
          onChange={(event) => setText(event.target.value)}
        />
      </label>
      <div className={styles.flags}>
        {(Object.keys(flagNames) as Flag[]).map((flag) => (
          <label key={flag}>
            <input
              type="checkbox"
              checked={flags.includes(flag)}
              onChange={() =>
                setFlags(flags.includes(flag) ? flags.filter((f) => f !== flag) : [...flags, flag])
              }
            />
            <code>{flag}</code> {flagNames[flag]}
          </label>
        ))}
      </div>
      <p className={styles.output}>
        {pieces}
        {text.slice(at)}
      </p>
      <p className={styles.verdict} aria-live="polite">
        {status(result, pattern)}
      </p>
    </section>
  )
}
