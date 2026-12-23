import type { JSX } from "react"
import Film from "../Film"
import styles from "./styles.module.css"

/** What was asked for so far, and the number on the screen */
function Queue({ asked, count }: { asked: string[]; count: number }): JSX.Element {
  return (
    <dl className={styles.queue}>
      <div>
        <dt>On the Screen</dt>
        <dd className={styles.count}>{count}</dd>
      </div>
      <div>
        <dt>Waiting for the Next Render</dt>
        <dd className={styles.waiting}>
          {asked.length ? asked.map((text, i) => <span key={i}>{text}</span>) : <em>Nothing</em>}
        </dd>
      </div>
    </dl>
  )
}

const three = <T,>(item: T): T[] => [item, item, item]

/** The same three updates written two ways. */
export function StateFilm(): JSX.Element {
  return (
    <Film
      caption="Both start at 0 and call the setter three times."
      parts={[
        {
          title: "Pass a Value",
          steps: [
            { run: "setCount(count + 1)", say: "count is 0, so this asks for 1." },
            { run: "setCount(count + 1)", say: "count is still 0, so this asks for 1 too." },
            { run: "setCount(count + 1)", say: "And so does this one." },
            { run: "Next render", say: "Asking for 1 three times still gives 1." },
          ],
          picture: (at) => <Queue asked={at > 3 ? [] : three("make it 1").slice(0, at)} count={at > 3 ? 1 : 0} />,
        },
        {
          title: "Pass a Function",
          steps: [
            { run: "setCount((c) => c + 1)", say: "This asks to add 1 to the newest value." },
            { run: "setCount((c) => c + 1)", say: "Then add 1 more." },
            { run: "setCount((c) => c + 1)", say: "And 1 more." },
            { run: "Next render", say: "React goes through them in order: 1, 2, 3." },
          ],
          picture: (at) => <Queue asked={at > 3 ? [] : three("add 1").slice(0, at)} count={at > 3 ? 3 : 0} />,
        },
      ]}
    />
  )
}

const start = ["Milk", "Bread", "Eggs"]

/** After Tea is added, a row keeps the note of its position or of its item. A row that React hasn't seen before starts empty. */
function Rows({ added, byIndex }: { added: boolean; byIndex: boolean }): JSX.Element {
  return (
    <ul className={styles.rows}>
      {(added ? ["Tea", ...start] : start).map((item, index) => {
        const owner = byIndex ? start[index] : start.find((name) => name === item)
        return (
          <li key={item}>
            <strong>{item}</strong>
            <span className={byIndex && owner !== item ? styles.wrong : undefined}>{owner ? `${owner} note` : "Empty note"}</span>
          </li>
        )
      })}
    </ul>
  )
}

/** The same list with two kinds of key. */
export function KeysFilm(): JSX.Element {
  return (
    <Film
      caption="Red notes are on the wrong row."
      parts={[
        {
          title: "key={index}",
          steps: [
            {
              run: "Add Tea to the top",
              say: "React thinks the first row is still the first row, so Tea gets the Milk note. Every note ends up on the wrong item, and Eggs loses its own.",
            },
          ],
          picture: (at) => <Rows added={at > 0} byIndex />,
        },
        {
          title: "key={item.id}",
          steps: [
            {
              run: "Add Tea to the top",
              say: "React knows each item by its id, so it moves the old rows down with their notes and makes one new row for Tea.",
            },
          ],
          picture: (at) => <Rows added={at > 0} byIndex={false} />,
        },
      ]}
    />
  )
}
