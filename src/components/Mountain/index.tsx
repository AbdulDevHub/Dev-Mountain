import { useEffect, useMemo, useRef, useState, type JSX, type ReactNode } from "react"
import { useHistory } from "@docusaurus/router"
import { useColorMode } from "@docusaurus/theme-common"
import Link from "@docusaurus/Link"
import useBaseUrl from "@docusaurus/useBaseUrl"
import { alongTrail, placePages, useValleys, type Place, type Valley } from "./places"
import { MountainStage, type Pinned } from "./stage"
import HeroSearch from "./HeroSearch"
import styles from "./styles.module.css"

function Chapter({
  valley,
  index,
  places,
  onPoint,
  onGroup,
}: {
  valley: Valley
  index: number
  places: Place[]
  onPoint: (place: Place | null) => void
  onGroup: (group: number) => void
}): JSX.Element {
  const mine = places.filter((place) => place.valley === index)
  const links = (group: number) => (
    <ul className={styles.pages}>
      {mine
        .filter((place) => place.group === group)
        .map((place) => (
          // On the item, because Docusaurus' Link uses the mouse events for preloading
          <li
            key={place.id}
            onMouseEnter={() => onPoint(place)}
            onMouseLeave={() => onPoint(null)}
            onFocus={() => onPoint(place)}
            onBlur={() => onPoint(null)}
          >
            <Link to={place.to} className={styles.page}>
              {place.title}
            </Link>
          </li>
        ))}
    </ul>
  )

  return (
    <section
      id={valley.slug}
      className={styles.chapter}
      aria-labelledby={`${valley.slug}-title`}
      data-chapter
    >
      <div className={styles.panel}>
        <h2 id={`${valley.slug}-title`} className={styles.valleyTitle} tabIndex={-1}>
          {valley.label}
        </h2>
        <p className={styles.valleyNote}>{valley.description}</p>
        {valley.groups.length === 1 ? (
          <div className={styles.only}>{links(0)}</div>
        ) : (
          <div className={styles.groups}>
            {valley.groups.map((group, g) => (
              <details
                key={group.label}
                name={`valley-${valley.slug}`}
                className={styles.group}
                open={g === 0}
                onMouseEnter={() => onGroup(g)}
                onMouseLeave={() => onGroup(-1)}
              >
                <summary>
                  <span>{group.label}</span>
                  <span className={styles.count}>
                    {group.pages.length}
                    <span className="sr-only"> pages</span>
                  </span>
                </summary>
                {links(g)}
              </details>
            ))}
          </div>
        )}
        <Link className={styles.more} to={valley.to}>
          Open {valley.label}
        </Link>
      </div>
    </section>
  )
}

/** The homepage opening and the walk around the mountain, one chapter per valley. */
export default function Mountain({ lede }: { lede: ReactNode }): JSX.Element {
  const valleys = useValleys()
  const places = useMemo(() => placePages(valleys), [valleys])
  const history = useHistory()
  const { colorMode } = useColorMode()
  const dataUrl = useBaseUrl("/terrain/mountain.bin")
  const still = useBaseUrl(`/terrain/still-${colorMode === "dark" ? "night" : "day"}.webp`)

  const root = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLElement>(null)
  const stage = useRef<MountainStage | null>(null)
  const pins = useRef<Pinned[]>([])
  const tipPin = useRef<Pinned | null>(null)
  const [chapter, setChapter] = useState(-1)
  const [picked, setPicked] = useState<Place | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const box = frame.current
    if (!box) return undefined
    let retry = 0
    let losses = 0

    const begin = () => {
      const made: MountainStage = new MountainStage({
        frame: box,
        chapters: () => Array.from(root.current?.querySelectorAll<HTMLElement>("[data-chapter]") ?? []),
        pins: () => (tipPin.current ? [...pins.current, tipPin.current] : pins.current),
        title: () => title.current,
        valleys,
        dataUrl,
        night: document.documentElement.dataset.theme === "dark",
        onPick: setPicked,
        onChapter: setChapter,
        onOpen: (place) => history.push(place.to),
        // Phones drop the picture to save memory, so build it again, but not for ever
        onLost: () => {
          made.destroy()
          setFailed(true)
          losses += 1
          if (losses <= 3) retry = window.setTimeout(begin, 500 * losses)
        },
      })
      stage.current = made
      made
        .start()
        .then(() => setFailed(false))
        .catch((error) => {
          // The page works without the map (every link is also in the lists): show the still picture
          console.warn("Map not shown:", error)
          made.destroy()
          setFailed(true)
        })
    }
    begin()

    return () => {
      window.clearTimeout(retry)
      stage.current?.destroy()
      stage.current = null
    }
    // The page list is fixed at build time
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => stage.current?.setNight(colorMode === "dark"), [colorMode])

  useEffect(() => {
    tipPin.current =
      picked && tip.current
        ? { element: tip.current, x: picked.x, z: picked.z, lift: 0.01, valley: chapter }
        : null
    if (!picked) tip.current?.removeAttribute("data-shown")
    stage.current?.wake()
  }, [picked, chapter])

  // On a phone the valley bar is wider than the screen, so keep the current valley in sight
  useEffect(() => {
    const bar = rail.current
    const current = bar?.children[Math.max(chapter, 0)] as HTMLElement | undefined
    if (bar && current) bar.scrollLeft = current.offsetLeft - (bar.clientWidth - current.offsetWidth) / 2
  }, [chapter])

  const point = (place: Place | null) => {
    setPicked(place)
    stage.current?.point(place)
  }

  const pin = (key: string, x: number, z: number, lift: number, valley: number) => (element: HTMLElement | null) => {
    pins.current = pins.current.filter((other) => other.element.dataset.key !== key)
    if (element) {
      element.dataset.key = key
      pins.current.push({ element, x, z, lift, valley })
    }
  }

  const goTo = (slug: string) => {
    const target = document.getElementById(slug)
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    target?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" })
    target?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true })
  }

  return (
    <div ref={root} className={styles.root}>
      <header className={styles.hero}>
        <h1 ref={title} className={styles.title}>
          Dev Mountain
        </h1>
        <div className={styles.heroFoot}>
          <p className={styles.lede}>{lede}</p>
          <HeroSearch
            places={places}
            valleys={valleys}
            onPoint={(place) => {
              point(place)
              stage.current?.peek(place ? place.valley : -1)
            }}
          />
        </div>
      </header>

      <div
        ref={frame}
        className={styles.frame}
        style={failed ? { background: `url("${still}") center / cover no-repeat` } : undefined}
      >
        <div className={styles.labels}>
          {valleys.map((valley, v) => {
            const [x, z] = alongTrail(v, 0.36)
            return (
              <a
                key={valley.slug}
                ref={pin(valley.slug, x, z, 0.008, -1)}
                href={`#${valley.slug}`}
                className={styles.sign}
                tabIndex={-1}
                aria-hidden="true"
                onClick={(event) => {
                  event.preventDefault()
                  goTo(valley.slug)
                }}
              >
                <span>{valley.label}</span>
              </a>
            )
          })}
          {valleys.flatMap((valley, v) =>
            valley.groups
              .filter((group) => group.label)
              .map((group, g) => {
                const own = places.filter((place) => place.valley === v && place.group === g)
                const middle = own[Math.floor(own.length / 2)]
                return (
                  <span
                    key={`${valley.slug}-${group.label}`}
                    ref={pin(`${valley.slug}-${g}`, middle.x, middle.z, 0.035, v)}
                    className={styles.camp}
                    aria-hidden="true"
                  >
                    <span>{group.label}</span>
                  </span>
                )
              }),
          )}
          <div ref={tip} className={styles.tip} aria-hidden="true">
            <span>{picked?.title}</span>
          </div>
        </div>
      </div>

      {valleys.map((valley, v) => (
        <Chapter
          key={valley.slug}
          valley={valley}
          index={v}
          places={places}
          onPoint={point}
          onGroup={(group) => stage.current?.pointGroup(group)}
        />
      ))}

      <nav ref={rail} className={styles.rail} aria-label="Valleys">
        {valleys.map((valley, v) => (
          <a
            key={valley.slug}
            href={`#${valley.slug}`}
            aria-current={chapter === v ? "location" : undefined}
            onMouseEnter={() => stage.current?.peek(v)}
            onMouseLeave={() => stage.current?.peek(-1)}
            onFocus={() => stage.current?.peek(v)}
            onBlur={() => stage.current?.peek(-1)}
            onClick={(event) => {
              event.preventDefault()
              goTo(valley.slug)
            }}
          >
            {valley.label}
          </a>
        ))}
      </nav>
    </div>
  )
}
