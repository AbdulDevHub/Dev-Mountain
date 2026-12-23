import type { CSSProperties, JSX } from "react"
import Link from "@docusaurus/Link"
import { inkOn } from "../PageTiles/inkOn"
import data from "./icons.json"
import styles from "./styles.module.css"

type Icon = { svg: string; logo?: boolean; colour?: string }
const icons = data as Record<string, Icon>

type Site = { name: string; to: string; icon: string; note?: string }

/**
 * Buttons that open other websites, each with its logo. For lists of links on resource pages.
 * `icon` is a name from `sites` in scripts/make_icons.mjs; without one it is a plain link icon.
 */
export default function SiteLinks({ sites }: { sites: Site[] }): JSX.Element {
  return (
    <ul className={styles.sites}>
      {sites.map((site) => {
        const icon = icons[site.icon] ?? icons[""]
        const plate = icon.colour && ({ "--plate": icon.colour, "--mark": inkOn(icon.colour) } as CSSProperties)
        return (
          <li key={site.to}>
            <Link className={styles.site} to={site.to}>
              <span className={styles.plate} style={plate || undefined} aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  className={icon.logo ? styles.logo : styles.line}
                  // Fixed file made by our own script, which rejects scripts and links
                  dangerouslySetInnerHTML={{ __html: icon.svg }}
                />
              </span>
              <span className={styles.words}>
                <span className={styles.name}>{site.name}</span>
                {site.note && <span className={styles.note}>{site.note}</span>}
              </span>
              <svg className={styles.arrow} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
