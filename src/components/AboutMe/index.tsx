import type { JSX, ReactNode } from "react"
import clsx from "clsx"
import Link from "@docusaurus/Link"
import useBaseUrl from "@docusaurus/useBaseUrl"
import { GITHUB_MARK } from "@site/src/components/githubMark"
import { ART, type ArtName } from "./art"
import styles from "./styles.module.css"

/** The room behind the left doorway of the About page, with the introduction on its wall. The picture comes from scripts/make_cave.py. */
export function Room({ children }: { children: ReactNode }): JSX.Element {
  return (
    <header className={styles.room}>
      <img className={styles.scene} src={useBaseUrl("/cave/room.webp")} width={1920} height={900} alt="" />
      <div className={styles.words}>{children}</div>
    </header>
  )
}

type Change = { what: string; before: string; after: string; /** Length of the second bar, out of 100 */ left: number }

/** Two bars for each result, so the drop is visible before anything is read. */
export function Changes({ changes }: { changes: Change[] }): JSX.Element {
  return (
    <ul className={styles.changes}>
      {changes.map(({ what, before, after, left }) => (
        <li key={what}>
          <p className={styles.what}>{what}</p>
          <p className={styles.row}>
            <span>Before</span>
            <span>{before}</span>
          </p>
          <span className={styles.bar} aria-hidden="true" />
          <p className={clsx(styles.row, styles.after)}>
            <span>After</span>
            <span>{after}</span>
          </p>
          <span className={clsx(styles.bar, styles.short)} style={{ width: `${left}%` }} aria-hidden="true" />
        </li>
      ))}
    </ul>
  )
}

type Project = { name: string; to: string; code: string; note: string; stack: string; art: ArtName }

/** Big link buttons, each with its own drawing. The whole button opens the project; the GitHub logo opens the code. */
export function Projects({ projects }: { projects: Project[] }): JSX.Element {
  return (
    <ul className={styles.projects}>
      {projects.map(({ name, to, code, note, stack, art }) => (
        <li key={name} className={styles.project}>
          <svg className={styles.art} viewBox="0 0 120 120" aria-hidden="true">
            {ART[art]}
          </svg>
          <div className={styles.about}>
            <Link className={styles.name} to={to}>
              {name}
            </Link>
            <p>{note}</p>
            <p className={styles.stack}>{stack}</p>
            <Link className={styles.code} to={code} aria-label={`${name} on GitHub`} title={`${name} on GitHub`}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={GITHUB_MARK} />
              </svg>
            </Link>
          </div>
        </li>
      ))}
    </ul>
  )
}

type Certificate = { title: string; from: string; when?: string; seal: "degree" | "cloud" | "spark" | "code"; pending?: boolean }

const SEALS: Record<Certificate["seal"], JSX.Element> = {
  degree: <path d="M50 37 L73 47 L50 57 L27 47 Z M36 52 V62 Q50 71 64 62 V52 M73 47 V61" />,
  cloud: <path d="M37 60 H63 a9 9 0 0 0 1 -18 a14 14 0 0 0 -27 -2 a10 10 0 0 0 0 20 Z" />,
  spark: <path d="M50 31 Q53 47 69 50 Q53 53 50 69 Q47 53 31 50 Q47 47 50 31 Z" />,
  code: <path d="M41 38 L29 50 L41 62 M59 38 L71 50 L59 62 M54 34 L46 66" />,
}

/** The wavy edge of a wax seal */
const EDGE = `M${Array.from({ length: 72 }, (_, i) => {
  const angle = (i / 72) * Math.PI * 2
  const radius = 42 + 3 * Math.cos(angle * 12)
  return `${(50 + radius * Math.cos(angle)).toFixed(1)} ${(50 + radius * Math.sin(angle)).toFixed(1)}`
}).join(" L")} Z`

/** Certificates as dark plaques with an amber frame. `pending` leaves the seal empty for something not finished yet. */
export function Certificates({ items }: { items: Certificate[] }): JSX.Element {
  return (
    <ul className={styles.certificates}>
      {items.map(({ title, from, when, seal, pending }) => (
        <li key={title} className={styles.certificate}>
          <div>
            <p className={styles.from}>{from}</p>
            <p className={styles.award}>{title}</p>
            <p className={styles.holder}>Abdul Hadi Khan</p>
            {when && <p className={styles.date}>{when}</p>}
          </div>
          <svg className={clsx(styles.seal, pending && styles.pending)} viewBox="0 0 100 130" aria-hidden="true">
            {!pending && <path className={styles.ribbon} d="M30 78 L22 126 L38 116 L49 128 L50 84 L51 128 L62 116 L78 126 L70 78 Z" />}
            <path className={styles.wax} d={EDGE} />
            <circle className={styles.ring} cx="50" cy="50" r="33" />
            <g className={styles.mark}>{SEALS[seal]}</g>
          </svg>
        </li>
      ))}
    </ul>
  )
}
