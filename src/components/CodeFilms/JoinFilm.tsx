import type { JSX } from "react"
import clsx from "clsx"
import Film from "../Film"
import { joinRows, orders, users, type Join } from "./joins"
import styles from "./styles.module.css"

const joins: Join[] = ["INNER", "LEFT", "RIGHT", "FULL OUTER"]
/** The longest result has this many rows, so the picture always keeps room for them */
const most = joinRows("FULL OUTER").length

function Side({ title, rows }: { title: string; rows: { key: string; text: string; lonely: boolean }[] }): JSX.Element {
  return (
    <div>
      <p>{title}</p>
      {rows.map(({ key, text, lonely }) => (
        <span key={key} className={clsx(lonely && styles.lonely)}>
          {text}
        </span>
      ))}
    </div>
  )
}

/** The same two tables joined four ways. Rows with no match have a dashed edge, and gaps are yellow. */
export function JoinFilm(): JSX.Element {
  return (
    <Film
      caption="Dashed rows have no match on the other side, and that's where the four joins differ."
      parts={[
        {
          title: "Users on the Left, Orders on the Right",
          steps: [
            { run: "INNER JOIN", say: "Only the matches. Cy never ordered and the Mug has no user, so both are left out." },
            { run: "LEFT JOIN", say: "Every user, even Cy. The missing order becomes NULL." },
            { run: "RIGHT JOIN", say: "Every order, even the Mug. The missing user becomes NULL." },
            { run: "FULL OUTER JOIN", say: "Everyone and everything, with NULL in the gaps." },
          ],
          picture: (at) => {
            const result = at === 0 ? [] : joinRows(joins[at - 1])
            return (
              <div className={styles.join} aria-hidden="true">
                <Side
                  title="users"
                  rows={users.map((user) => ({
                    key: user.name,
                    text: `${user.id} ${user.name}`,
                    lonely: !orders.some((order) => order.user_id === user.id),
                  }))}
                />
                <Side
                  title="orders"
                  rows={orders.map((order) => ({
                    key: order.item,
                    text: `${order.user_id ?? "?"} ${order.item}`,
                    lonely: order.user_id === null,
                  }))}
                />
                <div className={styles.joined}>
                  <p>What You Get</p>
                  {Array.from({ length: most }, (_, i) => result[i]).map((row, i) => (
                    <div key={i} className={clsx(!row && styles.empty)}>
                      <span className={clsx(row && row.name === null && styles.now)}>{row ? (row.name ?? "NULL") : ""}</span>
                      <span className={clsx(row && row.item === null && styles.now)}>{row ? (row.item ?? "NULL") : ""}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          },
        },
      ]}
    />
  )
}
