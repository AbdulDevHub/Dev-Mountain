import { useMemo, type ReactNode } from "react"
import clsx from "clsx"
import { ThemeClassNames } from "@docusaurus/theme-common"
import { useDoc } from "@docusaurus/plugin-content-docs/client"
import Heading from "@theme/Heading"
import MDXContent from "@theme/MDXContent"
import type { Props } from "@theme/DocItem/Content"
import MapCrop from "@site/src/components/MapCrop"
import Banner from "@site/src/components/MapCrop/Banner"
import { placePages, useValleys } from "@site/src/components/Mountain/places"

/**
 * Replaces the theme's version to put the page title in a band with a "you are here" map.
 * Pages that are not in a valley keep a plain title, and pages with their own "# Title" keep that.
 */
export default function DocItemContent({ children }: Props): ReactNode {
  const { metadata, frontMatter, contentTitle } = useDoc()
  const valleys = useValleys()
  const places = useMemo(() => placePages(valleys), [valleys])
  const here = places.find((place) => place.to === metadata.permalink)
  const showTitle = !frontMatter.hide_title && contentTitle === undefined
  const title = <Heading as="h1">{metadata.title}</Heading>

  return (
    <div className={clsx(ThemeClassNames.docs.docMarkdown, "markdown")}>
      {showTitle &&
        (here ? (
          <Banner map={<MapCrop places={places} valley={here.valley} here={here} span={300} />}>{title}</Banner>
        ) : (
          <header>{title}</header>
        ))}
      <MDXContent>{children}</MDXContent>
    </div>
  )
}
