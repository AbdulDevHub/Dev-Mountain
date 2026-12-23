import type { ReactNode } from "react"
import Original from "@theme-original/DocSidebar/Desktop/Content"
import type { Props } from "@theme/DocSidebar/Desktop/Content"
import SiteTools from "@site/src/components/SiteTools"

/** Puts the way home, the theme button and the search box above the page list. */
export default function DocSidebarDesktopContent(props: Props): ReactNode {
  return (
    <>
      <SiteTools place="side" />
      <Original {...props} />
    </>
  )
}
