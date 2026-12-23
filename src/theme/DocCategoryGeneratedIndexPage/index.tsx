import { useMemo, type ReactNode } from "react"
import { PageMetadata } from "@docusaurus/theme-common"
import DocBreadcrumbs from "@theme/DocBreadcrumbs"
import DocPaginator from "@theme/DocPaginator"
import Heading from "@theme/Heading"
import Original from "@theme-original/DocCategoryGeneratedIndexPage"
import type { Props } from "@theme/DocCategoryGeneratedIndexPage"
import MapCrop from "@site/src/components/MapCrop"
import Banner from "@site/src/components/MapCrop/Banner"
import PageTiles from "@site/src/components/PageTiles"
import { placePages, useValleys } from "@site/src/components/Mountain/places"
import styles from "./styles.module.css"

/** Valley landing pages show every page as a picture tile, by category, under a map of the valley. Other categories keep the theme's cards. */
export default function DocCategoryGeneratedIndexPage(props: Props): ReactNode {
  const { title, description, keywords, permalink, navigation } = props.categoryGeneratedIndex
  const valleys = useValleys()
  const places = useMemo(() => placePages(valleys), [valleys])
  const v = valleys.findIndex((valley) => valley.to === permalink)
  if (v === -1) return <Original {...props} />

  return (
    <>
      <PageMetadata title={title} description={description} keywords={keywords} />
      <DocBreadcrumbs />
      <div className="markdown">
        <Banner map={<MapCrop places={places} valley={v} span={430} />}>
          <Heading as="h1">{title}</Heading>
          <p>{description}</p>
        </Banner>
        {valleys[v].groups.map((group, g) => (
          <section key={group.slug} className={styles.group}>
            {/* The homepage links to these ids */}
            <Heading as="h2" id={group.slug}>
              {group.label || "Pages"}
            </Heading>
            <PageTiles pages={group.pages} hue={g} />
          </section>
        ))}
      </div>
      <DocPaginator previous={navigation.previous} next={navigation.next} />
    </>
  )
}
