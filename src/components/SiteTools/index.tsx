import type { JSX } from "react"
import clsx from "clsx"
import Link from "@docusaurus/Link"
import NavbarColorModeToggle from "@theme/Navbar/ColorModeToggle"
import SiteSearch from "../SiteSearch"

/**
 * The way home, the theme button and the search box for every page except the homepage: on top of the
 * sidebar, or across the top of a page that has none. Styles are in custom.css.
 */
export default function SiteTools({ place, search = true }: { place: "side" | "page"; search?: boolean }): JSX.Element {
  return (
    <div className={clsx("site-tools", `site-tools--${place}`)}>
      <Link className="site-home" to="/">
        Dev Mountain
      </Link>
      <NavbarColorModeToggle className="theme-toggle" />
      {search && <SiteSearch />}
    </div>
  )
}
