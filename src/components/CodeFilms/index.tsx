import type { JSX } from "react"
import clsx from "clsx"
import Film from "../Film"
import styles from "./styles.module.css"

const fewest = [0, 1, 2, 1, 1, 2, 2]
/** After each step: how many answers are filled in, which are new, and which ones it looked back at */
const moments: { filled: number; now: number[]; back?: number[] }[] = [
  { filled: 1, now: [0] },
  { filled: 3, now: [1, 2] },
  { filled: 5, now: [3, 4] },
  { filled: 6, now: [5], back: [4, 2, 1] },
  { filled: 7, now: [6], back: [5, 3, 2] },
]

/** Dynamic programming: the fewest coins for each amount, filled in from small to big. */
export function CoinsFilm(): JSX.Element {
  return (
    <Film
      caption="The coins are worth 1, 3 and 4, and making 0 takes none. Dashed boxes are the answers it looks back at."
      parts={[
        {
          title: "The Fewest Coins That Make 6",
          steps: [
            { run: "Amounts 1 and 2", say: "Only the 1 coin fits, so these take one coin and two coins." },
            { run: "Amounts 3 and 4", say: "There's a coin for each of these, so one is enough." },
            { run: "Amount 5", say: "The last coin was a 1, 3 or 4, so look back at 4, 2 and 1. The best of those is 1 coin, and one more makes 2." },
            { run: "Amount 6", say: "Look back at 5, 3 and 2. Amount 3 took only 1 coin, so 3 + 3 makes 6 with 2 coins." },
          ],
          picture: (at) => {
            const { filled, now, back } = moments[at]
            return (
              <div className={styles.coins} aria-hidden="true">
                <span className={styles.label}>Amount</span>
                {fewest.map((_, amount) => (
                  <span key={amount}>{amount}</span>
                ))}
                <span className={styles.label}>Coins</span>
                {fewest.map((coins, amount) => (
                  <span key={amount} className={clsx(styles.cell, now.includes(amount) && styles.now, back?.includes(amount) && styles.back)}>
                    {amount < filled ? coins : ""}
                  </span>
                ))}
              </div>
            )
          },
        },
      ]}
    />
  )
}

type Moment = { count: number; a: string; b: string }

function Workers({ count, a, b }: Moment): JSX.Element {
  return (
    <dl className={styles.workers}>
      <div>
        <dt>Worker A</dt>
        <dd>{a}</dd>
      </div>
      <div>
        <dt>Count</dt>
        <dd className={styles.count}>{count}</dd>
      </div>
      <div>
        <dt>Worker B</dt>
        <dd>{b}</dd>
      </div>
    </dl>
  )
}

const unlucky: Moment[] = [
  { count: 5, a: "Ready", b: "Ready" },
  { count: 5, a: "Has 5", b: "Ready" },
  { count: 5, a: "Has 5", b: "Has 5" },
  { count: 6, a: "Done", b: "Has 5" },
  { count: 6, a: "Done", b: "Done" },
]
const locked: Moment[] = [
  { count: 5, a: "Ready", b: "Ready" },
  { count: 5, a: "Has 5", b: "Ready" },
  { count: 5, a: "Has 5", b: "Waiting" },
  { count: 6, a: "Done", b: "Waiting" },
  { count: 7, a: "Done", b: "Done" },
]

/** Two workers each add 1 to the same count, with and without a lock. */
export function RaceFilm(): JSX.Element {
  return (
    <Film
      caption="Two workers each add 1 to a count of 5, so it should end at 7."
      parts={[
        {
          title: "Unlucky Timing",
          steps: [
            { run: "A reads 5", say: "It's about to add 1." },
            { run: "B reads 5", say: "A hasn't written anything yet, so B sees the old number." },
            { run: "A writes 6", say: "That's 5 + 1." },
            { run: "B writes 6", say: "Also 5 + 1, so one of the two is lost." },
          ],
          picture: (at) => <Workers {...unlucky[at]} />,
        },
        {
          title: "With a Lock",
          steps: [
            { run: "A locks and reads 5", say: "Now only A may touch the count." },
            { run: "B wants the lock", say: "A has it, so B has to wait." },
            { run: "A writes 6 and unlocks", say: "Now it's B's turn." },
            { run: "B reads 6 and writes 7", say: "B sees the new number, so nothing is lost." },
          ],
          picture: (at) => <Workers {...locked[at]} />,
        },
      ]}
    />
  )
}

export * from "./WebFilms"
export * from "./JoinFilm"
export * from "./FrameworkFilms"
export * from "./QualityFilms"
export * from "./CsFilms"
export * from "./ToolFilms"
