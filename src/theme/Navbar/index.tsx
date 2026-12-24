import { useEffect, useRef, type ReactNode } from "react"
import clsx from "clsx"
import { useLocation } from "@docusaurus/router"
import { useAllDocsData } from "@docusaurus/plugin-content-docs/client"
import { useNavbarMobileSidebar } from "@docusaurus/theme-common/internal"
import NavbarMobileSidebar from "@theme/Navbar/MobileSidebar"
import IconMenu from "@theme/Icon/Menu"
import SiteTools from "@site/src/components/SiteTools"

/**
 * There is no navbar. The homepage carries its own controls (src/components/Mountain). Reading pages
 * have theirs on top of the sidebar, pages without a sidebar get them across the top, and phones get
 * a Menu button that opens the theme's drawer.
 */
export default function Navbar(): ReactNode {
  const { shown, toggle } = useNavbarMobileSidebar()
  const { pathname } = useLocation()
  const docs = useAllDocsData()
  const nav = useRef<HTMLElement>(null)
  const menu = useRef<HTMLButtonElement>(null)

  // While the phone menu is open, the page behind it is out of reach and Escape closes it
  useEffect(() => {
    if (!shown) return undefined
    const behind = Array.from(nav.current?.parentElement?.children ?? []).filter((part) => part !== nav.current)
    behind.forEach((part) => part.toggleAttribute("inert", true))
    // A moment late, because the menu is still hidden now
    const wait = window.setTimeout(() => {
      const drawer = nav.current?.querySelector(".navbar-sidebar")
      if (drawer?.contains(document.activeElement)) return // Ctrl+K went to the search box
      drawer?.querySelector<HTMLElement>(".navbar-sidebar__close")?.focus()
    }, 60)
    const onKey = (event: KeyboardEvent) => {
      // In the search box, the first Escape clears it
      if (event.key === "Escape" && !event.defaultPrevented) toggle()
    }
    window.addEventListener("keydown", onKey)
    const button = menu.current
    return () => {
      window.clearTimeout(wait)
      window.removeEventListener("keydown", onKey)
      behind.forEach((part) => part.removeAttribute("inert"))
      button?.focus({ preventScroll: true })
    }
  }, [shown, toggle])

  if (pathname === "/") return null
  const path = pathname.replace(/\/$/, "")
  const hasSidebar = Object.values(docs).some(({ versions }) =>
    versions.some((version) => version.docs.some((doc) => doc.path.replace(/\/$/, "") === path)),
  )

  return (
    <nav ref={nav} className={clsx("site-nav", shown && "navbar-sidebar--show")} aria-label="Main">
      {/* Docusaurus' contents list measures ".navbar" and crashes without one, so give it an empty one */}
      <div className="navbar" style={{ display: "none" }} />
      {/* The search page has its own box */}
      {!hasSidebar && <SiteTools place="page" search={!pathname.startsWith("/search")} />}
      <button ref={menu} type="button" className="site-menu" aria-expanded={shown} onClick={toggle}>
        <IconMenu width={22} height={22} aria-hidden="true" />
        Menu
      </button>
      <div role="presentation" className="navbar-sidebar__backdrop" onClick={toggle} />
      <NavbarMobileSidebar />
    </nav>
  )
}
