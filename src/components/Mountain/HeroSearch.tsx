import { useId, useState, type JSX, type KeyboardEvent } from "react"
import { useHistory } from "@docusaurus/router"
import useBaseUrl from "@docusaurus/useBaseUrl"
import type { Place, Valley } from "./places"
import styles from "./styles.module.css"

const LIMIT = 6

/** Pages whose name, category or valley contains every typed word. Names that start with it go first. */
export function findPages(places: Place[], valleys: Valley[], typed: string): Place[] {
  const words = typed.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const score = (place: Place): number => {
    const title = place.title.toLowerCase()
    const valley = valleys[place.valley]
    const around = `${valley.label} ${valley.groups[place.group].label} ${place.id}`.toLowerCase()
    if (!words.every((word) => title.includes(word) || around.includes(word))) return 0
    if (title.startsWith(words[0])) return 3
    return words.every((word) => title.includes(word)) ? 2 : 1
  }
  return places
    .map((place) => ({ place, score: score(place) }))
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, LIMIT)
    .map((match) => match.place)
}

/** Search box: suggests pages while typing and points to them on the map. Enter searches the full text. */
export default function HeroSearch({
  places,
  valleys,
  onPoint,
}: {
  places: Place[]
  valleys: Valley[]
  onPoint: (place: Place | null) => void
}): JSX.Element {
  const id = useId()
  const history = useHistory()
  const searchUrl = useBaseUrl("/search")
  const [typed, setTyped] = useState("")
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(-1)
  const matches = findPages(places, valleys, typed)
  const showing = open && matches.length > 0

  const choose = (index: number) => {
    setAt(index)
    onPoint(matches[index] ?? null)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      setOpen(false)
      choose(-1)
    } else if (showing && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      // -1 is the text box itself, so the arrows pass through it when wrapping round
      const next = at + step
      choose(next < -1 ? matches.length - 1 : next >= matches.length ? -1 : next)
    }
  }

  return (
    <form
      className={styles.search}
      action={searchUrl}
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        if (at >= 0 && matches[at]) history.push(matches[at].to)
        else if (typed.trim()) history.push(`${searchUrl}?q=${encodeURIComponent(typed.trim())}`)
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return
        setOpen(false)
        choose(-1)
      }}
    >
      <label htmlFor={`${id}-box`} className="sr-only">
        Search the handbook
      </label>
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <path d="M20.5 20.5l-4.4-4.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <input
        id={`${id}-box`}
        name="q"
        type="search"
        role="combobox"
        aria-expanded={showing}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={showing && at >= 0 ? `${id}-${at}` : undefined}
        placeholder={`Search ${places.length} pages`}
        autoComplete="off"
        value={typed}
        onChange={(event) => {
          const value = event.target.value
          setTyped(value)
          setOpen(true)
          setAt(-1)
          onPoint(findPages(places, valleys, value)[0] ?? null)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      <button type="submit">Search</button>
      <ul id={`${id}-list`} role="listbox" aria-label="Matching pages" hidden={!showing}>
        {matches.map((place, i) => (
          <li
            key={place.id}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === at}
            onMouseEnter={() => choose(i)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => history.push(place.to)}
          >
            <span>{place.title}</span>
            <span className={styles.where}>
              {valleys[place.valley].groups[place.group].label || valleys[place.valley].label}
            </span>
          </li>
        ))}
      </ul>
    </form>
  )
}
