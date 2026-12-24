import { Fragment, type JSX } from "react"
import Link from "@docusaurus/Link"
import styles from "./styles.module.css"
import { useFilm } from "./useFilm"

/**
 * Small diagrams for resource pages, drawn with HTML so they follow the theme and stay readable
 * on phones and to screen readers. Import in any .md page:
 *   import { Flow, Bars, Choose, Tiers, Compare, WordMap, Cells, Nodes, Growth, Nest } from "@site/src/components/Diagrams"
 */

type Step = { title: string; value?: string; note?: string }

/**
 * Steps joined by arrows. `loop` adds a return line from the last step back to the first.
 * `play` lights up the steps in turn, by itself.
 */
export function Flow({
  steps,
  caption,
  loop,
  play = false,
}: {
  steps: Step[]
  caption: string
  loop?: string
  play?: boolean
}): JSX.Element {
  const { box, at, started, button, list, step: show } = useFilm(steps.length - 1, play)
  return (
    <figure className={styles.figure} ref={box}>
      <ol className={play ? `${styles.flow} ${styles.flowPlay}` : styles.flow} {...(play && list)}>
        {steps.map((step, i) => (
          <li
            key={step.title}
            className={`${styles.step} ${started && at === i ? styles.stepNow : ""}`}
            {...(play && show(i))}
          >
            {step.value && <span className={styles.value}>{step.value}</span>}
            <span className={styles.stepTitle}>{step.title}</span>
            {step.note && <span className={styles.note}>{step.note}</span>}
          </li>
        ))}
      </ol>
      {loop && (
        <p className={styles.loop}>
          <span>{loop}</span>
        </p>
      )}
      {play ? (
        <figcaption className={`${styles.caption} ${styles.playing}`}>
          <span>{caption}</span>
          {button}
        </figcaption>
      ) : (
        <figcaption className={styles.caption}>{caption}</figcaption>
      )}
    </figure>
  )
}

type Bar = { label: string; value: number; display: string }

/** Horizontal bars drawn to scale, for comparing two or more amounts of the same thing. */
export function Bars({ bars, caption }: { bars: Bar[]; caption: string }): JSX.Element {
  const max = Math.max(...bars.map((bar) => bar.value))
  return (
    <figure className={styles.figure}>
      <ul className={styles.bars}>
        {bars.map((bar) => (
          <li key={bar.label} className={styles.bar}>
            <span className={styles.barLabel}>{bar.label}</span>
            <span className={styles.track} aria-hidden="true">
              <span className={styles.fill} style={{ width: `${(bar.value / max) * 100}%` }} />
            </span>
            <span className={styles.barValue}>{bar.display}</span>
          </li>
        ))}
      </ul>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}

type Pick = { name: string; to: string }

/**
 * "Which one do I pick?" rows: a situation on the left, the answer on the right.
 * When the answer is a website or a page, give `pick` as a list of links instead of text. They are joined by "or";
 * set `together` when they are used as a pair.
 */
export function Choose({
  rows,
  caption,
}: {
  rows: { when: string; pick: string | Pick[]; together?: boolean; why?: string }[]
  caption: string
}): JSX.Element {
  return (
    <figure className={styles.figure}>
      <ul className={styles.choose}>
        {rows.map((row) => (
          <li key={row.when} className={styles.choice}>
            <span>{row.when}</span>
            <span className={styles.pick}>
              <span className={styles.stepTitle}>
                {typeof row.pick === "string"
                  ? row.pick
                  : row.pick.map((pick, i) => (
                      <Fragment key={pick.to}>
                        {i > 0 && <span className={styles.or}>{row.together ? " + " : " or "}</span>}
                        <Link to={pick.to}>{pick.name}</Link>
                      </Fragment>
                    ))}
              </span>
              {row.why && <span className={styles.note}>{row.why}</span>}
            </span>
          </li>
        ))}
      </ul>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}

type Level = "good" | "ok" | "warn" | "bad"

/** Neighbouring ranges from good to bad. The title carries the verdict, so colour is never alone. */
export function Tiers({
  tiers,
  caption,
}: {
  tiers: { range: string; title: string; note?: string; level: Level }[]
  caption: string
}): JSX.Element {
  return (
    <figure className={styles.figure}>
      <ol className={styles.tiers}>
        {tiers.map((tier) => (
          <li key={tier.range} className={`${styles.tier} ${styles[tier.level]}`}>
            <span className={styles.value}>{tier.range}</span>
            <span className={styles.stepTitle}>{tier.title}</span>
            {tier.note && <span className={styles.note}>{tier.note}</span>}
          </li>
        ))}
      </ol>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}

/** Two or more versions side by side, such as a weak prompt and a better one. */
export function Compare({
  items,
  caption,
}: {
  items: { title: string; text: string; note?: string; level: Level }[]
  caption: string
}): JSX.Element {
  return (
    <figure className={styles.figure}>
      <ul className={styles.compare}>
        {items.map((item) => (
          <li key={item.title} className={`${styles.tier} ${styles[item.level]}`}>
            <span className={styles.stepTitle}>{item.title}</span>
            <span className={styles.sample}>{item.text}</span>
            {item.note && <span className={styles.note}>{item.note}</span>}
          </li>
        ))}
      </ul>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}

/** Words placed on a 420 x 220 map, to show that similar meanings sit close together. */
export function WordMap({
  groups,
  caption,
}: {
  groups: { cx: number; cy: number; words: string[] }[]
  caption: string
}): JSX.Element {
  return (
    <figure className={styles.figure}>
      <svg
        className={styles.map}
        viewBox="0 0 420 220"
        role="img"
        aria-label={groups.map((group) => group.words.join(", ")).join(" | ")}
      >
        {groups.map((group) => (
          <g key={group.words[0]}>
            <ellipse cx={group.cx} cy={group.cy} rx="88" ry={16 + group.words.length * 14} />
            {group.words.map((word, i) => (
              <text
                key={word}
                x={group.cx}
                y={group.cy + 5 + (i - (group.words.length - 1) / 2) * 23}
                textAnchor="middle"
              >
                {word}
              </text>
            ))}
          </g>
        ))}
      </svg>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}

/** Rows of boxes: a list at different moments. `on` highlights boxes, `dim` fades them. */
export function Cells({
  rows,
  caption,
}: {
  rows: { label: string; cells: (string | number)[]; on?: number[]; dim?: number[] }[]
  caption: string
}): JSX.Element {
  return (
    <figure className={styles.figure}>
      <ol className={styles.cellRows}>
        {rows.map((row, r) => (
          <li key={r} className={styles.cellRow}>
            <span>{row.label}</span>
            <span className={styles.cells}>
              {row.cells.map((cell, i) => (
                <span
                  key={i}
                  className={`${styles.cell} ${row.on?.includes(i) ? styles.cellOn : ""} ${row.dim?.includes(i) ? styles.cellDim : ""}`}
                >
                  {cell}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ol>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}

/** Circles joined by lines, for trees, graphs and linked lists. Edges use node labels or ids. */
export function Nodes({
  nodes,
  edges,
  caption,
  arrows,
  width = 420,
  height = 200,
}: {
  nodes: { id: string; x: number; y: number; label?: string; on?: boolean }[]
  edges: [string, string][]
  caption: string
  arrows?: boolean
  width?: number
  height?: number
}): JSX.Element {
  const halfWidth = (node: { id: string; label?: string }): number =>
    Math.max(18, (node.label ?? node.id).length * 4.4 + 10)
  return (
    <figure className={styles.figure}>
      <svg
        className={styles.nodes}
        viewBox={`0 0 ${width} ${height}`}
        style={{ maxWidth: width * 1.3 }}
        role="img"
        aria-label={caption}
      >
        {edges.map(([from, to]) => {
          const a = nodes.find((node) => node.id === from)
          const b = nodes.find((node) => node.id === to)
          if (!a || !b) throw new Error(`Nodes: unknown edge ${from} to ${to}`)
          // Stop at the edge of the target box so an arrowhead stays visible.
          const dx = b.x - a.x
          const dy = b.y - a.y
          const t = 1 - Math.min(halfWidth(b) / Math.abs(dx || 1e-9), 18 / Math.abs(dy || 1e-9))
          const x = a.x + dx * t
          const y = a.y + dy * t
          const angle = (Math.atan2(dy, dx) * 180) / Math.PI
          return (
            <g key={`${from}-${to}`}>
              <line x1={a.x} y1={a.y} x2={x} y2={y} />
              {arrows && (
                <path d="M-8 -5 L0 0 L-8 5" transform={`translate(${x} ${y}) rotate(${angle})`} />
              )}
            </g>
          )
        })}
        {nodes.map((node) => (
          <g key={node.id} className={node.on ? styles.nodeOn : undefined}>
            <rect
              x={node.x - halfWidth(node)}
              y={node.y - 18}
              width={halfWidth(node) * 2}
              height="36"
              rx="18"
            />
            <text x={node.x} y={node.y + 5} textAnchor="middle">
              {node.label ?? node.id}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}

const curves: { label: string; steps: (n: number) => number; nudge?: number }[] = [
  { label: "O(2ⁿ)", steps: (n) => 2 ** n },
  { label: "O(n²)", steps: (n) => n * n },
  { label: "O(n log n)", steps: (n) => (n > 1 ? n * Math.log2(n) : 0) },
  { label: "O(n)", steps: (n) => n },
  { label: "O(log n)", steps: (n) => (n > 1 ? Math.log2(n) : 0), nudge: -4 },
  { label: "O(1)", steps: () => 1, nudge: 4 },
]

/** The Big-O picture: how fast the number of steps climbs for each common class. */
export function Growth({ caption }: { caption: string }): JSX.Element {
  const maxN = 20
  const maxSteps = 60
  const toX = (n: number): number => 30 + (n / maxN) * 420
  const toY = (steps: number): number => 260 - (steps / maxSteps) * 230
  return (
    <figure className={styles.figure}>
      <svg className={styles.growth} viewBox="0 0 540 290" role="img" aria-label={caption}>
        <path className={styles.axis} d="M30 20 V260 H450" />
        <text x="245" y="282" textAnchor="middle">
          More items →
        </text>
        <text x="16" y="140" textAnchor="middle" transform="rotate(-90 16 140)">
          More steps →
        </text>
        {curves.map((curve) => {
          const points: string[] = []
          let endX = 0
          let endY = 0
          for (let n = 0; n <= maxN && curve.steps(n) <= maxSteps; n += 0.05) {
            endX = toX(n)
            endY = toY(curve.steps(n))
            points.push(`${endX.toFixed(1)} ${endY.toFixed(1)}`)
          }
          const hitsTop = endX < 445
          return (
            <g key={curve.label}>
              <path className={styles.curve} d={`M${points.join(" L")}`} />
              <text
                x={hitsTop ? endX : endX + 8}
                y={hitsTop ? 20 : endY + 4 + (curve.nudge ?? 0)}
                textAnchor={hitsTop ? "middle" : "start"}
              >
                {curve.label}
              </text>
            </g>
          )
        })}
      </svg>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}

type Box = { label: string; note?: string; on?: boolean; row?: boolean; inside?: Box[] }

function NestBox({ label, note, on, row, inside }: Box): JSX.Element {
  return (
    <li className={on ? `${styles.nestBox} ${styles.nestOn}` : styles.nestBox}>
      <span className={styles.stepTitle}>{label}</span>
      {note && <span className={styles.note}> {note}</span>}
      {inside && (
        <ul className={row ? `${styles.nest} ${styles.nestRow}` : styles.nest}>
          {inside.map((box) => (
            <NestBox key={box.label} {...box} />
          ))}
        </ul>
      )}
    </li>
  )
}

/** Boxes inside boxes, such as the parts of a page. `row` puts a box's contents side by side. */
export function Nest({ boxes, caption }: { boxes: Box[]; caption: string }): JSX.Element {
  return (
    <figure className={styles.figure}>
      <ul className={styles.nest}>
        {boxes.map((box) => (
          <NestBox key={box.label} {...box} />
        ))}
      </ul>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}

/** Coloured labels with a note beside each. `color` is a hex value such as "#d93f0b". */
export function Swatches({
  items,
  caption,
}: {
  items: { name: string; color: string; note?: string }[]
  caption: string
}): JSX.Element {
  return (
    <figure className={styles.figure}>
      <ul className={styles.swatches}>
        {items.map(({ name, color, note }) => (
          <li key={name}>
            <span className={styles.swatch} style={{ background: color, color: readable(color) }}>
              {name}
            </span>
            {note && <span className={styles.note}>{note}</span>}
          </li>
        ))}
      </ul>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}

/** Black or white, whichever is easier to read on this colour. */
function readable(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const part = parseInt(hex.slice(i, i + 2), 16) / 255
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#000" : "#fff"
}
