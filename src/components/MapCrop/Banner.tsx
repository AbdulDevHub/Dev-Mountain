import type { JSX, ReactNode } from "react"
import styles from "./banner.module.css"

/** The band at the top of a page: heading on the left, a piece of the map melting in from the right. */
export default function Banner({ map, children }: { map: ReactNode; children: ReactNode }): JSX.Element {
  return (
    <header className={styles.banner}>
      <div className={styles.map}>{map}</div>
      <div className={styles.text}>{children}</div>
    </header>
  )
}
