import { useMemo, type ReactNode } from "react"
import Link from "@docusaurus/Link"
import { PageMetadata } from "@docusaurus/theme-common"
import DocBreadcrumbs from "@theme/DocBreadcrumbs"
import DocPaginator from "@theme/DocPaginator"
import Heading from "@theme/Heading"
import Original from "@theme-original/DocCategoryGeneratedIndexPage"
import type { Props } from "@theme/DocCategoryGeneratedIndexPage"
import MapCrop from "@site/src/components/MapCrop"
import Banner from "@site/src/components/MapCrop/Banner"
import { placePages, useValleys } from "@site/src/components/Mountain/places"
import styles from "./styles.module.css"

/** Valley landing pages list every page by category under a map of the valley. Other categories keep the theme's cards. */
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
        <div className={styles.groups}>
          {valleys[v].groups.map((group) => (
            <section key={group.label} className={group.label ? styles.group : styles.all}>
              {group.label && <h2>{group.label}</h2>}
              <ul>
                {group.pages.map((page) => (
                  <li key={page.id}>
                    <Link className={styles.page} to={page.to}>
                      {page.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <DocPaginator previous={navigation.previous} next={navigation.next} />
    </>
  )
}
