import { lazy, Suspense, useRef, useState, type JSX, type KeyboardEvent } from "react"
import Link from "@docusaurus/Link"
import useIsBrowser from "@docusaurus/useIsBrowser"
import styles from "./styles.module.css"

const SortPlayer = lazy(() => import("../SortPlayer"))
const RegexTester = lazy(() => import("../Playground/RegexTester"))
const GitTrip = lazy(() => import("../Playground/GitTrip"))
const RequestTrip = lazy(() => import("../Playground/RequestTrip"))
const ContrastChecker = lazy(() => import("../Playground/ContrastChecker"))

const demos = [
  {
    id: "sort",
    name: "Watch a Quick Sort",
    note: "Step through it with the matching code line lit.",
    to: "/resources/cs-concepts/sorting-algorithms",
    page: "Sorting Algorithms",
    demo: <SortPlayer sort="quick" />,
  },
  {
    id: "git",
    name: "Follow a Git Change",
    note: "See which command moves your work where.",
    to: "/resources/tools-workflow/git-cheatsheet",
    page: "the Git Cheatsheet",
    demo: <GitTrip />,
  },
  {
    id: "regex",
    name: "Test a Regex",
    note: "Type a pattern and see what it catches.",
    to: "/resources/cs-concepts/regex-cheatsheet",
    page: "the Regex Cheatsheet",
    demo: <RegexTester />,
  },
  {
    id: "request",
    name: "Trace a Web Request",
    note: "From typing an address to seeing the page.",
    to: "/resources/system-design/computer-and-network-fundamentals",
    page: "Computer and Network Fundamentals",
    demo: <RequestTrip />,
  },
  {
    id: "contrast",
    name: "Check a Colour Pair",
    note: "Find out if your text is readable.",
    to: "/resources/quality-testing-performance/accessibility-tools",
    page: "Accessibility Tools",
    demo: <ContrastChecker />,
  },
]

/** Real demos from the reading pages, one at a time. */
export default function TryIt(): JSX.Element {
  const [at, setAt] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const inBrowser = useIsBrowser()
  const shown = demos[at]

  const onKeyDown = (event: KeyboardEvent) => {
    const last = demos.length - 1
    const next = {
      ArrowDown: at === last ? 0 : at + 1,
      ArrowRight: at === last ? 0 : at + 1,
      ArrowUp: at === 0 ? last : at - 1,
      ArrowLeft: at === 0 ? last : at - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setAt(next)
    tabs.current[next]?.focus()
  }

  return (
    <section className={styles.section} aria-labelledby="try-it">
      <h2 id="try-it" className={styles.title}>
        Try It Here
      </h2>
      <p className={styles.note}>
        The pages have small tools to play with, for the ideas that only click once something moves.
      </p>
      <div className={styles.stage}>
        <div role="tablist" aria-label="Demos" className={styles.tabs} onKeyDown={onKeyDown}>
          {demos.map((demo, i) => (
            <button
              key={demo.id}
              ref={(element) => {
                tabs.current[i] = element
              }}
              type="button"
              role="tab"
              id={`try-${demo.id}`}
              aria-selected={i === at}
              aria-controls="try-panel"
              tabIndex={i === at ? 0 : -1}
              onClick={() => setAt(i)}
            >
              <span className={styles.name}>{demo.name}</span>
              <span className={styles.about}>{demo.note}</span>
            </button>
          ))}
        </div>
        <div
          id="try-panel"
          role="tabpanel"
          aria-labelledby={`try-${shown.id}`}
          className={styles.panel}
        >
          <div key={shown.id} className={`markdown ${styles.demo}`}>
            {inBrowser && <Suspense fallback={null}>{shown.demo}</Suspense>}
          </div>
          <Link className={styles.link} to={shown.to}>
            Read {shown.page}
          </Link>
        </div>
      </div>
    </section>
  )
}
