/** Lets the search box point at a page on the homepage mountain. Does nothing on other pages. */
const pointListeners = new Set<(id: string | null) => void>()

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
