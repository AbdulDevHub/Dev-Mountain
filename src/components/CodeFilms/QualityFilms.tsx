import type { JSX } from "react"
import clsx from "clsx"
import Film from "../Film"
import { contrast } from "../Playground/contrast"
import { bugs, catches, tests } from "./shipping"
import styles from "./styles.module.css"

/** Tests are added one at a time, and each one catches the bugs the others missed. */
export function BugFilm(): JSX.Element {
  return (
    <Film
      caption="The two ordinary orders miss half the bugs. The edges catch the rest."
      parts={[
        {
          title: "Four Bugs, Four Tests",
          steps: [
            { run: "$50 pays $10", say: "An ordinary order. It catches the code that never asks for money." },
            { run: "$150 is free", say: "Another ordinary order. It catches the code that always asks for money." },
            { run: "$100 is free", say: "Exactly on the line, which is where > and >= get mixed up." },
            { run: "-$5 is refused", say: "Something that should never happen, so the code forgot about it." },
          ],
          picture: (at) => (
            <ul className={styles.bugs} aria-hidden="true">
              {bugs.map(({ name, run }) => {
                const by = tests.findIndex(({ total }) => catches(total, run))
                const caught = by >= 0 && by < at
                return (
                  <li key={name} className={clsx(caught && styles.caught, by === at - 1 && styles.now)}>
                    <span>{name}</span>
                    <span>{caught ? "Caught" : "Gets through"}</span>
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

/** A shared link, with one tag added at a time. */
export function LinkFilm(): JSX.Element {
  return (
    <Film
      caption="Roughly how a link looks in a chat. Each app draws it a little differently."
      parts={[
        {
          title: "One Link, Three Tags",
          steps: [
            { run: "og:title", say: "The headline of the card. Without any title, people may see only a bare address." },
            { run: "og:description", say: "One or two lines that say what they'll get." },
            { run: "og:image", say: "A picture of 1200 x 630 catches the eye as people scroll." },
          ],
          picture: (at) => (
            <div className={styles.link} aria-hidden="true">
              <div className={clsx(styles.photo, at < 3 && styles.missing)}>{at < 3 ? "no picture" : "1200 x 630"}</div>
              <p>example.com{at < 1 && "/bread"}</p>
              <strong>{at < 1 ? "" : "Easy Sourdough Bread for Beginners"}</strong>
              <span>{at < 2 ? "" : "Bake your first loaf this weekend with four ingredients."}</span>
            </div>
          ),
        },
      ]}
    />
  )
}

const pairs = [
  { name: "Pale grey on white", text: "#aaaaaa", back: "#ffffff" },
  { name: "White on orange", text: "#ffffff", back: "#f59e0b" },
  { name: "Mid grey on white", text: "#8a8a8a", back: "#ffffff" },
  { name: "Dark grey on white", text: "#595959", back: "#ffffff" },
  { name: "Black on orange", text: "#000000", back: "#f59e0b" },
]

/** Colour pairs shown for real, with their contrast and what they're good for. */
export function ContrastSamples(): JSX.Element {
  return (
    <ul className={styles.contrast}>
      {pairs.map(({ name, text, back }) => {
        const ratio = contrast(text, back)
        return (
          <li key={name}>
            <span className={styles.swatch} style={{ color: text, background: back }}>
              {name}
            </span>
            <span>
              {/* Rounded down, so 4.49 never shows as a passing 4.5 */}
              <strong>{(Math.floor(ratio * 10) / 10).toFixed(1)}</strong>{" "}
              {ratio >= 4.5 ? "Good for any text" : ratio >= 3 ? "Only for large text and icons" : "Too faint for anything"}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
