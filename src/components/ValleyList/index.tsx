import type { JSX } from "react"
import Link from "@docusaurus/Link"
import { useValleys } from "../Mountain/places"
import styles from "./styles.module.css"

/** The five valleys as big rows, straight from sidebars-resources.ts. */
export default function ValleyList(): JSX.Element {
  return (
    <ul className={styles.valleys}>
      {useValleys().map((valley) => (
        <li key={valley.slug}>
          <Link className={styles.valley} to={valley.to}>
            <span className={styles.name}>{valley.label}</span>
            <span className={styles.note}>{valley.description}</span>
            <span className={styles.count}>{valley.count} pages</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** "134 pages in 5 valleys", so no page ever has the number written by hand. */
export function PageCount(): JSX.Element {
  const valleys = useValleys()
  return (
    <>
      {valleys.reduce((sum, valley) => sum + valley.count, 0)} pages in {valleys.length} valleys
    </>
  )
}
