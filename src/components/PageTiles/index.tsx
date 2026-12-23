import type { CSSProperties, JSX } from "react"
import clsx from "clsx"
import Link from "@docusaurus/Link"
import type { IndexPage } from "../../../plugins/page-index"
import type { Valley } from "../Mountain/places"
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

/** The picture on a tile. Icons come from scripts/make_icons.mjs; without one it is a mountain. */
function Plate({ icon: id, spot }: { icon: string; spot: number }): JSX.Element {
  const icon = icons[id] ?? icons[""]
  const plate = {
    ...(icon.colour && { "--plate": icon.colour, "--mark": inkOn(icon.colour) }),
    "--spot": `${(spot * 37) % 100}% ${(spot * 61 + 20) % 100}%`,
  } as CSSProperties
  return (
    <span className={styles.plate} style={plate} aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        className={icon.logo ? styles.logo : styles.line}
        // Fixed file made by our own script, which rejects scripts and links
        dangerouslySetInnerHTML={{ __html: icon.svg }}
      />
    </span>
  )
}

/** Pages as picture tiles: a logo on its own brand colour, or a line icon on the colour of the category. */
export default function PageTiles({ pages, hue }: { pages: IndexPage[]; hue: number }): JSX.Element {
  return (
    <ul className={styles.tiles}>
      {pages.map((page, i) => (
        <li key={page.id} data-hue={hue % 4}>
          <Link className={styles.tile} to={page.to}>
            <Plate icon={page.id} spot={i + hue * 3} />
            <span className={styles.name}>{page.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** A valley's categories as small tiles that open their section of the valley page, in the same colours. */
export function CategoryTiles({ valley, onPoint }: { valley: Valley; onPoint: (group: number) => void }): JSX.Element {
  return (
    <ul className={clsx(styles.tiles, styles.small)}>
      {valley.groups.map((group, g) => (
        // On the item, because Docusaurus' Link uses the mouse events for preloading
        <li
          key={group.slug}
          data-hue={g % 4}
          onMouseEnter={() => onPoint(g)}
          onMouseLeave={() => onPoint(-1)}
          onFocus={() => onPoint(g)}
          onBlur={() => onPoint(-1)}
        >
          <Link className={styles.tile} to={`${valley.to}#${group.slug}`}>
            <Plate icon={`category:${group.slug}`} spot={g * 3 + 1} />
            <span className={styles.name}>{group.label || "Pages"}</span>
            <span className={styles.count}>
              {group.pages.length} {group.pages.length === 1 ? "page" : "pages"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
