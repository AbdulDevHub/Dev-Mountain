import type { JSX } from "react"
import Link from "@docusaurus/Link"
import { GITHUB_MARK } from "@site/src/components/githubMark"
import { useColorMode } from "@docusaurus/theme-common"
import styles from "./sky.module.css"

/** The dot of the "i" in the title: the sun by day, the moon by night. Pressing it swaps them. */
export function ThemeDot(): JSX.Element {
  const { colorMode, setColorMode } = useColorMode()
  const next = colorMode === "dark" ? "light" : "dark"
  return (
    <button
      type="button"
      className={styles.dot}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      onClick={() => setColorMode(next)}
    >
      {/* Both are here and the CSS picks one, so it is right before the page's scripts run */}
      <svg className={styles.sun} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4.5" fill="currentColor" />
        <path d="M12 1.5v2.5M12 20v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M1.5 12H4M20 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" />
      </svg>
      <svg className={styles.moon} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.5 14.2A8.8 8.8 0 1 1 9.8 3.5a7 7 0 0 0 10.7 10.7z" fill="currentColor" />
      </svg>
    </button>
  )
}

/** The flag on the summit, which opens the repo. Its foot is at the bottom left corner. */
export function GitHubFlag(): JSX.Element {
  return (
    <a
      className={styles.flag}
      href="https://github.com/AbdulDevHub/Dev-Mountain"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Dev Mountain on GitHub"
      title="Dev Mountain on GitHub"
    >
      <svg viewBox="0 0 76 92" aria-hidden="true">
        <path className={styles.pole} d="M3.5 90V4" />
        <path className={styles.cloth} d="M4 7C18 1 30 13 44 8S62 5 70 8V46C62 43 58 41 44 46S18 39 4 45Z" />
        <path
          className={styles.cat}
          transform="translate(23.5 13.5) scale(1.12)"
          d={GITHUB_MARK}
        />
      </svg>
    </a>
  )
}

/**
 * The name over the tunnel, and a see-through link over its mouth. The tunnel itself is part of the
 * mountain (tunnel.ts). A shortcut like the signs: the tab is the way in for keyboards.
 */
export function AboutTunnel({ onLight }: { onLight: (on: boolean) => void }): JSX.Element {
  return (
    <div onMouseEnter={() => onLight(true)} onMouseLeave={() => onLight(false)}>
      <Link className={styles.tunnel} to="/about" tabIndex={-1} aria-hidden="true">
        <span>About</span>
      </Link>
    </div>
  )
}
