import { useEffect, useLayoutEffect, useRef, type JSX } from "react"
import clsx from "clsx"
import Link from "@docusaurus/Link"
import useIsBrowser from "@docusaurus/useIsBrowser"
import { useLocation } from "@docusaurus/router"
import { useValleys } from "../Mountain/places"
import { goToValley, useChapter } from "../Mountain/link"
import styles from "./styles.module.css"

type Tab = { label: string; to: string; slug?: string }

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

/** Where the slider was last, so it glides on from there when the page behind the bar changes */
let last: { left: number; width: number } | null = null

function useTabs(): { tabs: Tab[]; current: number; home: boolean } {
  const valleys = useValleys()
  const chapter = useChapter()
  const { pathname } = useLocation()
  const path = pathname.replace(/\/$/, "")
  const home = path === ""
  const tabs: Tab[] = [
    ...valleys.map(({ label, to, slug }) => ({ label, to, slug })),
    { label: "About", to: "/about" },
  ]
  const inValley = valleys.findIndex(
    (valley) => valley.to === path || valley.groups.some((group) => group.pages.some((page) => page.to === path)),
  )
  const about = /^\/(about|about-me|docs)(\/|$)/.test(path)
  return { tabs, home, current: home ? chapter : about ? tabs.length - 1 : inValley }
}

/** The five valleys and About as one switch with a sliding yellow marker. On the homepage it walks the mountain. */
export default function SiteTabs({ className, only }: { className?: string; only?: "valleys" }): JSX.Element {
  const { tabs, current, home } = useTabs()
  const shown = only === "valleys" ? tabs.filter((tab) => tab.slug) : tabs
  const isBrowser = useIsBrowser()
  const track = useRef<HTMLElement>(null)
  const thumb = useRef<HTMLSpanElement>(null)

  useBrowserLayoutEffect(() => {
    const bar = track.current
    const mark = thumb.current
    if (!bar || !mark || !isBrowser) return undefined
    const place = (left: number, width: number) => {
      mark.style.transform = `translateX(${left}px)`
      mark.style.width = `${width}px`
    }
    const settle = () => {
      const tab = bar.querySelector<HTMLElement>("[data-current]")
      mark.toggleAttribute("data-shown", Boolean(tab))
      if (!tab || !tab.offsetWidth) return
      place(tab.offsetLeft, tab.offsetWidth)
      if (!only) last = { left: tab.offsetLeft, width: tab.offsetWidth }
      // On a phone the bar is wider than the screen, so keep the current tab in sight
      bar.scrollLeft = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2
    }
    if (!mark.style.width && last && !only) {
      place(last.left, last.width)
      mark.getBoundingClientRect() // start from the old spot, so the move is animated
    }
    settle()
    const watcher = new ResizeObserver(settle)
    watcher.observe(bar)
    return () => watcher.disconnect()
  }, [current, isBrowser, only])

  return (
    <nav ref={track} className={clsx(styles.track, className)} aria-label={only ? "Valleys" : "Sections"}>
      <span ref={thumb} className={styles.thumb} aria-hidden="true" />
      {shown.map((tab, i) => (
        <Link
          key={tab.to}
          className={styles.tab}
          to={tab.to}
          data-current={i === current ? "" : undefined}
          aria-current={i === current ? (home ? "location" : "true") : undefined}
          onClick={(event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey) return
            if (home && tab.slug && goToValley(tab.slug)) event.preventDefault()
          }}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}

/** The same links as rows for the phone menu */
export function SiteTabsMenu({ onClick }: { onClick?: () => void }): JSX.Element {
  const { tabs, current, home } = useTabs()
  return (
    <>
      {tabs.map((tab, i) => (
        <li key={tab.to} className="menu__list-item">
          <Link
            className={clsx("menu__link", !home && i === current && "menu__link--active")}
            to={tab.to}
            onClick={onClick}
          >
            {tab.label}
          </Link>
        </li>
      ))}
    </>
  )
}
