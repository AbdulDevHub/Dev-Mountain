import { useEffect, useId, useMemo, useRef, useState, type JSX, type KeyboardEvent } from "react"
import clsx from "clsx"
import { useHistory } from "@docusaurus/router"
import useBaseUrl from "@docusaurus/useBaseUrl"
import { fetchIndexesByWorker, searchByWorker, type Found } from "@theme/searchByWorker"
import { placePages, useValleys, type Place, type Valley } from "../Mountain/places"
import { pointAt } from "../Mountain/link"
import styles from "./styles.module.css"

const BY_NAME = 5
const IN_TEXT = 4

type Match = { key: string; title: string; note: string; to: string; id: string | null }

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
    .slice(0, BY_NAME)
    .map((match) => match.place)
}

/**
 * The search box: on the homepage, on top of the sidebar and in the phone menu, one per page. Suggests
 * pages by name, then places where the words appear in the text. On the homepage it is larger, opens
 * upwards, and the mountain turns to the suggested page. Ctrl+K opens it.
 */
export default function SiteSearch({
  hero,
  onSummon,
  onLeave,
}: {
  hero?: boolean
  /** Ctrl+K was pressed: bring the box into view if it is in a closed menu */
  onSummon?: () => void
  onLeave?: () => void
}): JSX.Element {
  const id = useId()
  const history = useHistory()
  const baseUrl = useBaseUrl("/")
  const searchUrl = useBaseUrl("/search")
  const valleys = useValleys()
  const places = useMemo(() => placePages(valleys), [valleys])
  const box = useRef<HTMLInputElement>(null)
  const [typed, setTyped] = useState("")
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(-1)
  const [found, setFound] = useState<Found[]>([])
  const [looking, setLooking] = useState(false)

  const summon = useRef(onSummon)
  useEffect(() => {
    summon.current = onSummon
  })

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return
      if (!box.current?.offsetParent) return // in a part of the page this screen size does not show
      event.preventDefault()
      const enter = () => {
        box.current?.focus()
        box.current?.select()
      }
      // A hidden box cannot be typed in: it fades out as the homepage scrolls, or sits in the closed phone menu
      if (hero || summon.current) {
        if (hero) window.scrollTo({ top: 0, behavior: "instant" })
        summon.current?.()
        requestAnimationFrame(() => requestAnimationFrame(enter))
      } else enter()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [hero])

  useEffect(() => {
    const words = typed.trim()
    setFound([])
    setLooking(words.length >= 2)
    if (words.length < 2) return undefined
    let stale = false
    const wait = window.setTimeout(() => {
      searchByWorker(baseUrl, "", words, 12)
        .then((results) => !stale && setFound(results))
        .catch((error) => console.warn("Full-text search not available:", error))
        .finally(() => !stale && setLooking(false))
    }, 120)
    return () => {
      stale = true
      window.clearTimeout(wait)
    }
  }, [typed, baseUrl])

  const matches = useMemo<Match[]>(() => {
    const named = findPages(places, valleys, typed).map((place) => ({
      key: place.id,
      title: place.title,
      note: valleys[place.valley].groups[place.group].label || valleys[place.valley].label,
      to: place.to,
      id: place.id,
    }))
    const taken = new Set(named.map((match) => match.to))
    const inText: Match[] = []
    for (const { document: doc, page } of found) {
      const to = `${doc.u}${doc.h ?? ""}`
      if (taken.has(to) || taken.has(doc.u) || inText.length >= IN_TEXT) continue
      taken.add(doc.u)
      const place = places.find((other) => other.to === doc.u)
      const title = place?.title ?? (page ? page.t : doc.t)
      const section = page ? doc.s || doc.t : ""
      inText.push({ key: to, title, note: section === title ? "" : section, to, id: place?.id ?? null })
    }
    return [...named, ...inText]
  }, [places, valleys, typed, found])

  const words = typed.trim()
  const showing = open && words.length > 0

  const choose = (index: number) => {
    setAt(index)
    pointAt(matches[index]?.id ?? null)
  }

  const leave = () => {
    setOpen(false)
    setAt(-1)
    pointAt(null)
  }

  const go = (to: string) => {
    leave()
    setTyped("")
    box.current?.blur()
    onLeave?.()
    history.push(to)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      // The browser would empty the box itself, which counts as typing and opens it again
      // With nothing typed, Escape is left for the phone menu
      if (typed) event.preventDefault()
      setTyped("")
      leave()
    } else if (showing && matches.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      // -1 is the text box itself, so the arrows pass through it when wrapping round
      const next = at + step
      choose(next < -1 ? matches.length - 1 : next >= matches.length ? -1 : next)
    }
  }

  return (
    <form
      className={clsx(styles.search, hero && styles.hero)}
      action={searchUrl}
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        if (at >= 0 && matches[at]) go(matches[at].to)
        else if (words) go(`${searchUrl}?q=${encodeURIComponent(words)}`)
        else box.current?.focus()
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) leave()
      }}
    >
      <label htmlFor={`${id}-box`} className="sr-only">
        Search the handbook
      </label>
      <svg className={styles.lens} width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <path d="M20.5 20.5l-4.4-4.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <input
        ref={box}
        id={`${id}-box`}
        className={styles.box}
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
          pointAt(findPages(places, valleys, value)[0]?.id ?? null)
        }}
        onFocus={() => {
          setOpen(true)
          // Fetch the index early, so the first results come quickly
          fetchIndexesByWorker(baseUrl, "").catch(() => undefined)
        }}
        // Still focused after Escape, so a click has to open it again
        onClick={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      {hero && (
        <kbd className={styles.keys} aria-hidden="true">
          Ctrl K
        </kbd>
      )}
      {/* Pressing the button or the list must not take the focus away, or the box closes first */}
      <button type="submit" className={styles.go} onMouseDown={(event) => event.preventDefault()}>
        Search
      </button>
      <div
        className={styles.results}
        hidden={!showing || (looking && matches.length === 0)}
        onMouseDown={(event) => event.preventDefault()}
      >
        <ul id={`${id}-list`} role="listbox" aria-label="Matching pages">
          {matches.map((match, i) => (
            <li
              key={match.key}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === at}
              onMouseEnter={() => choose(i)}
              onClick={() => go(match.to)}
            >
              <span>{match.title}</span>
              <span className={styles.note}>{match.note}</span>
            </li>
          ))}
        </ul>
        {matches.length === 0 && <p>No page matches yet. Try fewer or shorter words.</p>}
      </div>
    </form>
  )
}
