import type { LoadContext, Plugin } from "@docusaurus/types"
import type { LoadedContent } from "@docusaurus/plugin-content-docs"

export type IndexPage = { id: string; title: string; to: string }
export type IndexGroup = {
  label: string
  /** The label in lower case with dashes: its section on the valley page, and its icon */
  slug: string
  pages: IndexPage[]
}
export type IndexValley = {
  label: string
  description: string
  to: string
  /** Categories in the valley. A valley with none (AI) has one group with an empty label. */
  groups: IndexGroup[]
}

const slugOf = (label: string): string => label.toLowerCase().match(/[a-z0-9]+/g)?.join("-") ?? "pages"

type SidebarItem = {
  type: string
  id?: string
  label?: string
  link?: { type: string; permalink?: string; description?: string }
  items?: SidebarItem[]
}

/**
 * Shares the valley > category > page list with the whole site, so the homepage, the map and the
 * reading pages always match sidebars-resources.ts. Read it with useValleys().
 */
export default function pageIndex(_context: LoadContext): Plugin {
  return {
    name: "page-index",
    async allContentLoaded({ allContent, actions }) {
      const docs = allContent["docusaurus-plugin-content-docs"]?.resources as LoadedContent
      const version = docs.loadedVersions[0]
      const byId = new Map(version.docs.map((doc) => [doc.id, doc]))

      const pagesIn = (items: SidebarItem[] = []): IndexPage[] =>
        items.flatMap((item) => {
          if (item.type === "category") return pagesIn(item.items)
          const doc = item.id ? byId.get(item.id) : undefined
          if (!doc) return []
          const title = (doc.frontMatter.sidebar_label as string | undefined) ?? doc.title
          return [{ id: doc.id, title, to: doc.permalink }]
        })

      const valleys: IndexValley[] = (version.sidebars.resourcesSidebar as SidebarItem[])
        .filter((item) => item.type === "category")
        .map((valley) => {
          const items = valley.items ?? []
          const groups = items
            .filter((item) => item.type === "category")
            .map((group) => ({
              label: group.label ?? "",
              slug: slugOf(group.label ?? ""),
              pages: pagesIn(group.items),
            }))
            .filter((group) => group.pages.length > 0)
          const loose = pagesIn(items.filter((item) => item.type !== "category"))
          if (loose.length) {
            const label = groups.length ? "More" : ""
            groups.push({ label, slug: slugOf(label), pages: loose })
          }
          return {
            label: valley.label ?? "",
            description: valley.link?.description ?? "",
            to: valley.link?.permalink ?? "/resources",
            groups,
          }
        })

      actions.setGlobalData({ valleys })
    },
  }
}
