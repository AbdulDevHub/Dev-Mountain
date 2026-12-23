import { useState, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import { joinNotes, joinRows, orders, users, type Join } from "./joins"
import styles from "./styles.module.css"

function Table({
  title,
  head,
  rows,
}: {
  title: string
  head: string[]
  rows: (string | number | null)[][]
}): JSX.Element {
  return (
    <div>
      <p className={styles.question}>{title}</p>
      <table className={styles.table}>
        <thead>
          <tr>
            {head.map((name) => (
              <th key={name} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join()}>
              {row.map((cell, i) => (
                <td key={head[i]} className={cell === null ? styles.slow : undefined}>
                  {cell ?? "NULL"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Pick a kind of join and see which rows come back. */
export default function JoinPicker(): JSX.Element {
  const [join, setJoin] = useState<Join>("INNER")
  const query = `SELECT users.name, orders.item
FROM users
${join} JOIN orders ON orders.user_id = users.id;`
  return (
    <section className={styles.panel} aria-label="Try each join">
      <div className={styles.fields}>
        <Table title="users (Left)" head={["id", "name"]} rows={users.map((u) => [u.id, u.name])} />
        <Table
          title="orders (Right)"
          head={["user_id", "item"]}
          rows={orders.map((o) => [o.user_id, o.item])}
        />
      </div>
      <div className={styles.chips}>
        {(Object.keys(joinNotes) as Join[]).map((name) => (
          <button key={name} type="button" aria-pressed={join === name} onClick={() => setJoin(name)}>
            {name}
          </button>
        ))}
      </div>
      <CodeBlock language="sql">{query}</CodeBlock>
      <Table
        title="Result"
        head={["name", "item"]}
        rows={joinRows(join).map((row) => [row.name, row.item])}
      />
      <p className={styles.verdict} aria-live="polite">
        {joinNotes[join]}
      </p>
    </section>
  )
}
