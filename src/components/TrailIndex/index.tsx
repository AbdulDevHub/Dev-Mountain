import type { JSX } from "react"
import Link from "@docusaurus/Link"
import { useAllDocsData } from "@docusaurus/plugin-content-docs/client"
import useBaseUrl from "@docusaurus/useBaseUrl"
import sidebars from "@site/sidebars-resources"
import styles from "./styles.module.css"

type Item = {
  type?: string
  id?: string
  label?: string
  link?: { slug?: string; description?: string }
  items?: Item[]
}

export type Trail = { label: string; count: number; to: string }
export type Valley = Trail & { description: string; trails: Trail[] }

function docIds(items: Item[] = []): string[] {
  return items.flatMap((item) =>
    item.type === "category" ? docIds(item.items) : item.id ? [item.id] : [],
  )
}

/**
 * One entry per valley in sidebars-resources.ts, each holding its categories.
 * A valley with no categories (AI) gets a single row linking to its landing page.
 */
export function useValleys(): Valley[] {
  const base = useBaseUrl("/resources")
  const docs = useAllDocsData().resources?.versions[0]?.docs ?? []
  const pathById = new Map(docs.map((doc) => [doc.id, doc.path]))
  const root = (sidebars as Record<string, Item[]>).resourcesSidebar ?? []

  return root
    .filter((item) => item.type === "category" && item.label)
    .map((valley) => {
      const label = valley.label as string
      const count = docIds(valley.items).length
      const to = `${base}${valley.link?.slug ?? ""}`
      const trails = (valley.items ?? [])
        .filter((item) => item.type === "category" && item.label)
        .map((category) => {
          const ids = docIds(category.items)
          return {
            label: category.label as string,
            count: ids.length,
            to: pathById.get(ids[0]) ?? base,
          }
        })

      return {
        label,
        count,
        to,
        description: valley.link?.description ?? "",
        trails: trails.length ? trails : [{ label: `All ${label} Pages`, count, to }],
      }
    })
}

export default function TrailIndex({ valleys }: { valleys: Valley[] }): JSX.Element {
  return (
    <section className={styles.section} aria-labelledby="trail-index">
      <div className="container">
        <h2 id="trail-index" className={styles.title}>
          Pick a Valley
        </h2>
        {valleys.map((valley) => (
          <section key={valley.label} className={styles.valley}>
            <div>
              <h3 className={styles.valleyTitle}>
                <Link className={styles.valleyLink} to={valley.to}>
                  {valley.label}
                </Link>
              </h3>
              <p className={styles.note}>{valley.description}</p>
            </div>
            <ul className={styles.list}>
              {valley.trails.map((trail) => (
                <li key={trail.label}>
                  <Link className={styles.trail} to={trail.to}>
                    <span>{trail.label}</span>
                    <span className={styles.count}>
                      {trail.count}
                      <span className="sr-only"> pages</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  )
}
