import { useEffect, useRef, type JSX } from "react"
import clsx from "clsx"
import Link from "@docusaurus/Link"
import { useLocation } from "@docusaurus/router"
import { useValleys } from "../Mountain/places"
import styles from "./styles.module.css"

type Tab = { label: string; to: string }

function useTabs(): Tab[] {
  return [...useValleys().map(({ label, to }) => ({ label, to })), { label: "About", to: "/about" }]
}

/** The five valleys and About as one switch on the homepage. The yellow marker slides to the valley on screen. */
export default function SiteTabs({ current, className }: { current: number; className?: string }): JSX.Element {
  const tabs = useTabs()
  const track = useRef<HTMLElement>(null)
  const thumb = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const bar = track.current
    const mark = thumb.current
    if (!bar || !mark) return undefined
    const settle = () => {
      const tab = bar.querySelector<HTMLElement>("[data-current]")
      mark.toggleAttribute("data-shown", Boolean(tab))
      if (!tab || !tab.offsetWidth) return
      mark.style.transform = `translateX(${tab.offsetLeft}px)`
      mark.style.width = `${tab.offsetWidth}px`
      // On a phone the bar is wider than the screen, so keep the current tab in sight
      bar.scrollLeft = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2
    }
    settle()
    const watcher = new ResizeObserver(settle)
    watcher.observe(bar)
    return () => watcher.disconnect()
  }, [current])

  return (
    <nav ref={track} className={clsx(styles.track, className)} aria-label="Sections">
      <span ref={thumb} className={styles.thumb} aria-hidden="true" />
      {tabs.map((tab, i) => (
        <Link
          key={tab.to}
          className={styles.tab}
          to={tab.to}
          data-current={i === current ? "" : undefined}
          aria-current={i === current ? "location" : undefined}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}

/** The same links as rows for the phone menu on reading pages */
export function SiteTabsMenu({ onClick }: { onClick?: () => void }): JSX.Element {
  const tabs = useTabs()
  const valleys = useValleys()
  const path = useLocation().pathname.replace(/\/$/, "")
  const about = /^\/(about|about-me|docs)(\/|$)/.test(path)
  const current = about
    ? tabs.length - 1
    : valleys.findIndex(
        (valley) => valley.to === path || valley.groups.some((group) => group.pages.some((page) => page.to === path)),
      )
  return (
    <>
      {tabs.map((tab, i) => (
        <li key={tab.to} className="menu__list-item">
          <Link className={clsx("menu__link", i === current && "menu__link--active")} to={tab.to} onClick={onClick}>
            {tab.label}
          </Link>
        </li>
      ))}
    </>
  )
}
