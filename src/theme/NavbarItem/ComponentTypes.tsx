import type { ComponentTypesObject } from "@theme/NavbarItem/ComponentTypes"
import ComponentTypes from "@theme-original/NavbarItem/ComponentTypes"
import SiteTabs, { SiteTabsMenu } from "@site/src/components/SiteTabs"

type Props = { mobile?: boolean; onClick?: () => void }

/** Adds "custom-tabs" to the navbar item types usable in docusaurus.config.ts */
export default {
  ...ComponentTypes,
  "custom-tabs": ({ mobile, onClick }: Props) =>
    mobile ? <SiteTabsMenu onClick={onClick} /> : <SiteTabs className="site-tabs" />,
} as ComponentTypesObject
