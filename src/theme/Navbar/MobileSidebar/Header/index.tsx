import type { ReactNode } from "react"
import Link from "@docusaurus/Link"
import { useNavbarMobileSidebar } from "@docusaurus/theme-common/internal"
import NavbarColorModeToggle from "@theme/Navbar/ColorModeToggle"
import IconClose from "@theme/Icon/Close"
import SiteSearch from "@site/src/components/SiteSearch"

/** Top of the phone menu: the way home, the theme button and the search box. */
export default function NavbarMobileSidebarHeader(): ReactNode {
  const { shown, toggle } = useNavbarMobileSidebar()
  const close = () => shown && toggle()
  return (
    <div className="navbar-sidebar__brand">
      <Link className="site-home" to="/" onClick={close}>
        Dev Mountain
      </Link>
      <NavbarColorModeToggle className="theme-toggle" />
      <button type="button" aria-label="Close menu" className="clean-btn navbar-sidebar__close" onClick={toggle}>
        <IconClose color="var(--dm-muted)" />
      </button>
      <SiteSearch onSummon={() => !shown && toggle()} onLeave={close} />
    </div>
  )
}
