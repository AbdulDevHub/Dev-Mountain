import type { ReactNode } from "react"
import clsx from "clsx"
import { useColorMode } from "@docusaurus/theme-common"
import Original from "@theme-original/ColorModeToggle"
import type { Props } from "@theme/ColorModeToggle"

/**
 * Two states instead of three. The theme's light > dark > system order means the first press can pick
 * the look already on screen, which seems broken. New visitors still start with their system's setting.
 */
export default function ColorModeToggle({ className, ...props }: Props): ReactNode {
  const { colorMode } = useColorMode()
  return (
    <Original
      {...props}
      className={clsx("theme-toggle", className)}
      value={colorMode}
      respectPrefersColorScheme={false}
    />
  )
}
