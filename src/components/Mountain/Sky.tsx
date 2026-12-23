import type { JSX } from "react"
import Link from "@docusaurus/Link"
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
          d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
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
