import type { JSX } from "react"
import Film from "../Film"
import { bash, files, lines, pipe, powershell } from "./pipes"
import styles from "./styles.module.css"
import { line, press, targets } from "./vimEdits"

const size = (bytes: number): string => (bytes > 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${(bytes / 1e3).toFixed(1)} KB`)

/** What a chain of commands holds after each step. */
export function PipeFilm({ shell }: { shell: "bash" | "powershell" }): JSX.Element {
  const linux = shell === "bash"
  const stages: { code: string; job: string }[] = linux ? bash : powershell
  const held = linux
    ? [lines, ...bash.map((_, i) => pipe(lines, bash.slice(0, i + 1)))]
    : [files, ...powershell.map((_, i) => pipe(files, powershell.slice(0, i + 1)))].map((all) =>
        all.map(({ Name, Length }) => `${Name.padEnd(10)} ${size(Length)}`)
      )

  return (
    <Film
      caption={linux ? "Which page was visited most? The answer is home, three times." : "Which two files are the biggest?"}
      parts={[
        {
          title: linux ? "Find the Most Visited Page" : "Find the Biggest Files",
          steps: [
            linux ? { run: "cat visits.txt", say: "Every visit, one on each line." } : { run: "Get-ChildItem", say: "Every file in this folder." },
            ...stages.map(({ code, job }) => ({ run: `| ${code}`, say: `${job}.` })),
          ],
          picture: (at) => (
            <pre className={styles.held} aria-hidden="true">
              {held[Math.max(0, at - 1)].join("\n")}
            </pre>
          ),
        },
      ]}
    />
  )
}

const edits = [
  { verb: "d", target: 0, say: "Delete to the next word." },
  { verb: "d", target: 1, say: "Delete the whole word, wherever you are in it." },
  { verb: "c", target: 2, say: "Empty the quotes and start typing." },
  { verb: "y", target: 3, say: "Copy to the end of the line. Nothing disappears." },
  { verb: "d", target: 4, say: "Delete the whole line." },
] as const

/** Five Vim edits on the same line, with what each one takes. */
export function VimFilm(): JSX.Element {
  return (
    <Film
      caption="The cursor is on the i of big each time. Yellow is what the keys act on."
      parts={[
        {
          title: "Verb + Target",
          steps: edits.map(({ verb, target, say }) => ({ run: press(verb, targets[target]).keys, say })),
          picture: (at) => (
            <ul className={styles.found} aria-hidden="true">
              {edits.map(({ verb, target }, i) => {
                const { keys, from, to } = press(verb, targets[target])
                return (
                  <li key={keys}>
                    {i < at ? (
                      <>
                        {line.slice(0, from)}
                        <mark>{line.slice(from, to)}</mark>
                        {line.slice(to)}
                      </>
                    ) : (
                      line
                    )}
                  </li>
                )
              })}
            </ul>
          ),
        },
      ]}
    />
  )
}

/** The same trick typed into a glued query and into one with a placeholder. */
export function InjectionFilm(): JSX.Element {
  const trick = "' OR '1'='1"
  const box = (code: JSX.Element, result: string, bad: boolean) =>
    (at: number): JSX.Element => (
      <div className={styles.query} aria-hidden="true">
        <pre className={styles.held}>{at >= 2 ? code : "SELECT * FROM users\nWHERE email = ..."}</pre>
        <p className={at >= 3 ? (bad ? styles.leak : styles.kept) : undefined}>{at >= 3 ? result : " "}</p>
      </div>
    )
  return (
    <Film
      caption="A visitor types a trick into the email box. '1'='1' is always true."
      parts={[
        {
          title: "Glued Into the Command",
          steps: [
            { run: trick, say: "The visitor types this as their email." },
            { run: `email = '${trick}'`, say: "It becomes part of the command." },
            { run: "Every user", say: "The database hands over everyone." },
          ],
          picture: box(
            <>
              {"SELECT * FROM users\nWHERE email = '"}
              <mark>{trick}</mark>
              {"'"}
            </>,
            "Every user comes back",
            true
          ),
        },
        {
          title: "With a Placeholder",
          steps: [
            { run: trick, say: "The visitor types the same thing." },
            { run: "email = ?", say: "The text is sent separately, as plain text." },
            { run: "Nobody", say: "No one has that odd email, so nothing leaks." },
          ],
          picture: box(<>{"SELECT * FROM users\nWHERE email = ?"}</>, "Nobody comes back", false),
        },
      ]}
    />
  )
}

/** A still picture of frosted glass, made with the CSS shown under it. */
export function GlassSample(): JSX.Element {
  return (
    <div className={styles.glassStage}>
      <div className={styles.glass}>Glass Card</div>
    </div>
  )
}
