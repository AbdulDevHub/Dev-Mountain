import type { CSSProperties, JSX } from "react"
import Link from "@docusaurus/Link"
import type { IndexPage } from "../../../plugins/page-index"
import data from "./icons.json"
import styles from "./styles.module.css"

type Icon = { svg: string; logo?: boolean; colour?: string }
const icons = data as Record<string, Icon>

/** Black or white, whichever reads better on the colour */
function inkOn(colour: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(colour.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return light > 0.36 ? "oklch(0.24 0.04 160)" : "#fff"
}

/**
 * Pages as picture tiles: a logo on its own brand colour, or a line icon on the colour of the category.
 * Icons come from scripts/make_icons.mjs; a page without one gets a mountain.
 */
export default function PageTiles({ pages, hue }: { pages: IndexPage[]; hue: number }): JSX.Element {
  return (
    <ul className={styles.tiles} data-hue={hue % 4}>
      {pages.map((page, i) => {
        const icon = icons[page.id] ?? icons[""]
        const plate = {
          ...(icon.colour && { "--plate": icon.colour, "--mark": inkOn(icon.colour) }),
          "--spot": `${(i * 37 + hue * 23) % 100}% ${(i * 61 + 20) % 100}%`,
        } as CSSProperties
        return (
          <li key={page.id}>
            <Link className={styles.tile} to={page.to}>
              <span className={styles.plate} style={plate} aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  className={icon.logo ? styles.logo : styles.line}
                  // Fixed file made by our own script, which rejects scripts and links
                  dangerouslySetInnerHTML={{ __html: icon.svg }}
                />
              </span>
              <span className={styles.name}>{page.title}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
