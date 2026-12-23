import { useSyncExternalStore } from "react"

/**
 * Lets the navbar talk to the homepage mountain: the tabs follow the valley on screen,
 * and the search box points at a page on the map. Does nothing on other pages.
 */
let chapter = -1
const chapterListeners = new Set<() => void>()
const pointListeners = new Set<(id: string | null) => void>()

export function setChapter(next: number): void {
  if (next === chapter) return
  chapter = next
  chapterListeners.forEach((listener) => listener())
}

/** The valley shown on the homepage, or -1 */
export function useChapter(): number {
  return useSyncExternalStore(
    (listener) => {
      chapterListeners.add(listener)
      return () => chapterListeners.delete(listener)
    },
    () => chapter,
    () => -1,
  )
}

/** Marks a page on the map by its id, or clears the mark */
export function pointAt(id: string | null): void {
  pointListeners.forEach((listener) => listener(id))
}

export function onPointAt(listener: (id: string | null) => void): () => void {
  pointListeners.add(listener)
  return () => {
    pointListeners.delete(listener)
  }
}

/** Scrolls the homepage to a valley. Returns false when the valley is not on this page. */
export function goToValley(slug: string): boolean {
  const target = document.getElementById(slug)
  if (!target?.matches("[data-chapter]")) return false
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  target.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" })
  target.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true })
  return true
}
