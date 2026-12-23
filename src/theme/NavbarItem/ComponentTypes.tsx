import type { ComponentTypesObject } from "@theme/NavbarItem/ComponentTypes"
import ComponentTypes from "@theme-original/NavbarItem/ComponentTypes"
import { SiteTabsMenu } from "@site/src/components/SiteTabs"

/** Adds "custom-tabs" to the menu item types usable in docusaurus.config.ts */
export default {
  ...ComponentTypes,
  "custom-tabs": ({ onClick }: { onClick?: () => void }) => <SiteTabsMenu onClick={onClick} />,
} as ComponentTypesObject
