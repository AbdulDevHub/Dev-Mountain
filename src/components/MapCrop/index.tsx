import type { JSX } from "react"
import useBaseUrl from "@docusaurus/useBaseUrl"
import { TRAILS, type Place } from "../Mountain/places"
import styles from "./styles.module.css"

/** Map units: the whole mountain is 1000 wide, matching static/terrain/contours.svg */
const toMap = (v: number) => ((v + 1) / 2) * 1000

/**
 * A top-down piece of the mountain map with one valley's trail and its pages as markers.
 * With `here`, the picture centres on that page and marks it.
 */
export default function MapCrop({
  places,
  valley,
  here,
  span,
}: {
  places: Place[]
  valley: number
  here?: Place
  /** How much of the map to show, in map units across */
  span: number
}): JSX.Element {
  const contours = useBaseUrl("/terrain/contours.svg")
  const ratio = 0.75 // height for each unit of width, same as the CSS
  const line = TRAILS[valley].map(([x, z]) => [toMap(x), toMap(z)])
  const middle = here ? [toMap(here.x), toMap(here.z)] : line[Math.round(line.length * 0.42)]
  const left = middle[0] - span / 2
  const top = middle[1] - (span * ratio) / 2
  const percent = (start: number, size: number) => `${(start / (1000 - size)) * 100}%`

  return (
    <div className={styles.map} aria-hidden="true">
      <div
        className={styles.contours}
        style={{
          maskImage: `url("${contours}")`,
          maskSize: `${(1000 / span) * 100}%`,
          maskPosition: `${percent(left, span)} ${percent(top, span * ratio)}`,
        }}
      />
      <svg viewBox={`${left} ${top} ${span} ${span * ratio}`}>
        <polyline
          className={styles.trail}
          points={line.map((point) => point.map(Math.round).join(",")).join(" ")}
          strokeWidth={span / 120}
          strokeDasharray={`${span / 60} ${span / 80}`}
        />
        {places
          .filter((place) => place.valley === valley && place.id !== here?.id)
          .map((place) => (
            <circle
              key={place.id}
              className={here ? styles.other : styles.marker}
              cx={toMap(place.x)}
              cy={toMap(place.z)}
              r={here ? span / 100 : span / 70}
              strokeWidth={span / 220}
            />
          ))}
        {here && (
          <circle
            className={styles.marker}
            cx={toMap(here.x)}
            cy={toMap(here.z)}
            r={span / 38}
            strokeWidth={span / 110}
          />
        )}
      </svg>
    </div>
  )
}
