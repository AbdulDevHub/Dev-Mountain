import type { JSX, ReactNode } from "react"
import clsx from "clsx"
import Link from "@docusaurus/Link"
import useBaseUrl from "@docusaurus/useBaseUrl"
import data from "./icons.json"
import styles from "./styles.module.css"

const icons = data as Record<string, { svg: string }>
/** For a guide without a line in the script */
const PLAIN = '<path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" /><path d="M14 2v6h6" />'

/** One light of the cave: a wide picture, and a square one for phones. Made by scripts/make_cave.py. */
function Light({ name, className }: { name: "day" | "left" | "right"; className: string }): JSX.Element {
  const folder = useBaseUrl("/cave/")
  return (
    <picture>
      <source media="(max-width: 760px)" srcSet={`${folder}tall-${name}.webp`} width={800} height={800} />
      <img className={className} src={`${folder}wide-${name}.webp`} width={1600} height={767} alt="" />
    </picture>
  )
}

/** One doorway, for the band on top of a page: the right one with its books for the guides, the left one for About Me. */
export function CaveCrop({ door = "right" }: { door?: "left" | "right" }): JSX.Element {
  const folder = useBaseUrl("/cave/")
  return (
    <div className={clsx(styles.crop, door === "left" && styles.cropLeft)} aria-hidden="true">
      <img className={styles.day} src={`${folder}wide-day.webp`} width={1600} height={767} alt="" />
      <img className={styles.lamp} src={`${folder}wide-${door}.webp`} width={1600} height={767} alt="" />
    </div>
  )
}

type Door = { to: string; label: string; note: string }

/**
 * Inside the tunnel on the mountain: a cave with two lit passages, each a link. Pointing at one turns
 * its lamp up and the other down. The lights are separate pictures, added together.
 */
export default function Cave({ left, right, children }: { left: Door; right: Door; children: ReactNode }): JSX.Element {
  return (
    <header className={styles.cave}>
      <div className={styles.scene} aria-hidden="true">
        <Light name="day" className={styles.day} />
        <Light name="left" className={clsx(styles.lamp, styles.lampLeft)} />
        <Light name="right" className={clsx(styles.lamp, styles.lampRight)} />
      </div>
      <div className={styles.words}>{children}</div>
      <nav className={styles.doors} aria-label="Ways on from here">
        {[left, right].map((door, i) => (
          <Link key={door.to} className={clsx(styles.door, i ? styles.doorRight : styles.doorLeft)} to={door.to}>
            <span className={styles.sign}>
              <span className={styles.label}>{door.label}</span>
              <span className={styles.note}>{door.note}</span>
            </span>
          </Link>
        ))}
      </nav>
    </header>
  )
}

/** Big link buttons for the how-to guides. Pictures come from `guides` in scripts/make_icons.mjs. */
export function GuideLinks({ links }: { links: Door[] }): JSX.Element {
  return (
    <ul className={styles.guides}>
      {links.map((link) => (
        <li key={link.to}>
          <Link className={styles.guide} to={link.to}>
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              // Fixed file made by our own script, which rejects scripts and links
              dangerouslySetInnerHTML={{ __html: icons[link.to.split("/").pop() ?? ""]?.svg ?? PLAIN }}
            />
            <span>
              <span className={styles.guideName}>{link.label}</span>
              <span className={styles.guideNote}>{link.note}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
