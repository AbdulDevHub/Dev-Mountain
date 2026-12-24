import { useEffect, useMemo, useRef, useState, type JSX, type ReactNode } from "react"
import clsx from "clsx"
import { useHistory } from "@docusaurus/router"
import { useColorMode } from "@docusaurus/theme-common"
import Link from "@docusaurus/Link"
import useBaseUrl from "@docusaurus/useBaseUrl"
import { alongTrail, placePages, useValleys, type Place, type Valley } from "./places"
import { ABOUT, MountainStage, type Pinned } from "./stage"
import { LABEL_LIFT, MOUTH } from "./tunnel"
import { goToValley, onPointAt } from "./link"
import { AboutTunnel, GitHubFlag, ThemeDot } from "./Sky"
import { CategoryTiles } from "../PageTiles"
import SiteSearch from "../SiteSearch"
import SiteTabs from "../SiteTabs"
import styles from "./styles.module.css"

function Chapter({ valley, onGroup }: { valley: Valley; onGroup: (group: number) => void }): JSX.Element {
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
        <CategoryTiles valley={valley} onPoint={onGroup} />
        <Link className={styles.more} to={valley.to}>
          Open {valley.label}
        </Link>
      </div>
    </section>
  )
}

/** The last stop, in front of the tunnel */
function AboutChapter(): JSX.Element {
  return (
    <section id="about" className={clsx(styles.chapter, styles.last)} aria-labelledby="about-title" data-chapter>
      <div className={styles.panel}>
        <h2 id="about-title" className={styles.valleyTitle} tabIndex={-1}>
          About
        </h2>
        <p className={styles.valleyNote}>
          What Dev Mountain is, how its pages are organised, how the site is built, and how to add or suggest a page.
        </p>
        <div className={styles.ways}>
          <Link className={styles.more} to="/about">
            Open About
          </Link>
          <Link className={styles.quiet} to="/about-me">
            About Me
          </Link>
          <Link className={styles.quiet} to="/about#docusaurus-guide">
            Docusaurus Guide
          </Link>
        </div>
      </div>
    </section>
  )
}

/** The homepage opening and the walk around the mountain: one chapter per valley, then About. */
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
  const dot = useRef<HTMLDivElement>(null)
  const flag = useRef<HTMLDivElement>(null)
  const tip = useRef<HTMLDivElement>(null)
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
        flag: () => flag.current,
        titles: () => [title.current, dot.current],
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
          // The page works without the map (every page is also on its valley page): show the still picture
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

  const pin = (
    key: string,
    x: number,
    z: number,
    lift: number,
    valley: number,
    more?: Pick<Pinned, "also" | "tall">,
  ) => (element: HTMLElement | null) => {
    pins.current = pins.current.filter((other) => other.element.dataset.key !== key)
    if (element) {
      element.dataset.key = key
      pins.current.push({ element, x, z, lift, valley, ...more })
    }
  }

  // The search box turns the mountain to the page it suggests
  useEffect(
    () =>
      onPointAt((id) => {
        const place = places.find((other) => other.id === id) ?? null
        setPicked(place)
        stage.current?.point(place)
        stage.current?.peek(place ? place.valley : -1)
      }),
    [places],
  )

  return (
    <div ref={root} className={styles.root}>
      <header className={styles.hero}>
        <h1 ref={title} className={styles.title} aria-label="Dev Mountain">
          Dev Mounta<span className={styles.stem}>i</span>n
        </h1>
        {/* The same words again, unseen and in front of the map, to put the dot exactly on its "i" */}
        <div ref={dot} className={clsx(styles.title, styles.dotLayer)}>
          <span aria-hidden="true">Dev Mounta</span>
          <span className={styles.letter}>
            <span aria-hidden="true">i</span>
            <ThemeDot />
          </span>
          <span aria-hidden="true">n</span>
        </div>
        <div className={styles.heroFoot}>
          <p className={styles.lede}>{lede}</p>
          <SiteSearch hero />
        </div>
      </header>

      <div
        ref={frame}
        className={styles.frame}
        style={failed ? { background: `url("${still}") center / cover no-repeat` } : undefined}
      >
        {failed && (
          <div className={styles.flagAlone}>
            <GitHubFlag />
          </div>
        )}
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
                  goToValley(valley.slug)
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
          <div ref={pin("about", ...MOUTH, LABEL_LIFT, -1, { also: ABOUT, tall: true })} className={styles.cave}>
            <AboutTunnel onLight={(on) => stage.current?.light(on)} />
          </div>
          <div ref={flag} className={styles.summit}>
            <GitHubFlag />
          </div>
          <div ref={tip} className={styles.tip} aria-hidden="true">
            <span>{picked?.title}</span>
          </div>
        </div>
      </div>

      {valleys.map((valley) => (
        <Chapter key={valley.slug} valley={valley} onGroup={(group) => stage.current?.pointGroup(group)} />
      ))}
      <AboutChapter />

      <SiteTabs current={chapter} className={styles.tabs} />
    </div>
  )
}
