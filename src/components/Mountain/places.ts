import { usePluginData } from "@docusaurus/useGlobalData"
import type { IndexPage, IndexValley } from "../../../plugins/page-index"
import trails from "./trails.json"

export type Valley = IndexValley & { slug: string; count: number }
/** Where a page sits: which trail, which category along it, and the spot on the ground (-1 to 1). */
export type Place = IndexPage & { valley: number; group: number; x: number; z: number }

export const TRAILS = trails as [number, number][][]

const FIRST = 0.07
const LAST = 0.9

/** A point part of the way along a trail: 0 is the foot, 1 is the summit. */
export function alongTrail(valley: number, t: number): [number, number] {
  const line = TRAILS[valley % TRAILS.length]
  const at = Math.min(Math.max(t, 0), 1) * (line.length - 1)
  const i = Math.min(Math.floor(at), line.length - 2)
  const f = at - i
  return [
    line[i][0] + (line[i + 1][0] - line[i][0]) * f,
    line[i][1] + (line[i + 1][1] - line[i][1]) * f,
  ]
}

/** Every valley in sidebars-resources.ts with its categories and pages. */
export function useValleys(): Valley[] {
  const { valleys } = usePluginData("page-index") as { valleys: IndexValley[] }
  if (valleys.length > TRAILS.length) {
    throw new Error("New valley: add its bearing to VALLEYS in scripts/make_terrain.py and run it")
  }
  return valleys.map((valley) => ({
    ...valley,
    slug: valley.to.split("/").pop() ?? "",
    count: valley.groups.reduce((sum, group) => sum + group.pages.length, 0),
  }))
}

/** Spreads each valley's pages evenly up its trail, with a longer gap between categories. */
export function placePages(valleys: Valley[]): Place[] {
  return valleys.flatMap((valley, v) => {
    const slots = valley.count - 1 + (valley.groups.length - 1) * 1.2
    let slot = 0
    return valley.groups.flatMap((group, g) => {
      if (g > 0) slot += 1.2
      return group.pages.map((page) => {
        const [x, z] = alongTrail(v, FIRST + (LAST - FIRST) * (slots > 0 ? slot++ / slots : 0.5))
        return { ...page, valley: v, group: g, x, z }
      })
    })
  })
}
