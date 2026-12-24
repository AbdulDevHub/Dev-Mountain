import type { CSSProperties, JSX } from "react"
import clsx from "clsx"
import Film from "../Film"
import styles from "./styles.module.css"

const flexMoments: CSSProperties[] = [
  { justifyContent: "flex-start", alignItems: "flex-start" },
  { justifyContent: "center", alignItems: "flex-start" },
  { justifyContent: "space-between", alignItems: "flex-start" },
  { justifyContent: "space-between", alignItems: "center" },
  { justifyContent: "space-between", alignItems: "center", flexDirection: "column" },
]
const flexSteps = [
  { css: "justify-content: center", tailwind: "justify-center", say: "Justify moves the boxes along the line, which runs left to right." },
  { css: "justify-content: space-between", tailwind: "justify-between", say: "The ends touch the edges, and the free space goes in between." },
  { css: "align-items: center", tailwind: "items-center", say: "Align moves them across the line, so up and down." },
  { css: "flex-direction: column", tailwind: "flex-col", say: "Now the line runs down, so justify and align swap directions." },
]

/** Flexbox settings added one by one. `tailwind` shows class names instead of CSS. */
export function FlexFilm({ tailwind = false }: { tailwind?: boolean }): JSX.Element {
  return (
    <Film
      caption="Each step keeps the settings before it, except that a new justify replaces the old one."
      parts={[
        {
          title: "Three Boxes in a Flex Parent",
          steps: flexSteps.map((step) => ({ run: tailwind ? step.tailwind : step.css, say: step.say })),
          picture: (at) => (
            <div className={styles.flex} style={flexMoments[at]} aria-hidden="true">
              <span>1</span>
              <span>2</span>
              <span>3</span>
            </div>
          ),
        },
      ]}
    />
  )
}

const nums = [1, 2, 3, 4, 5]
/** What each step looks at (as positions), and what comes out */
const arrayMoments: { used: number; result: number[] }[] = [
  { used: 0, result: [] },
  { used: 5, result: [2, 4, 6, 8, 10] },
  { used: 5, result: [3, 4, 5] },
  { used: 3, result: [3] },
  { used: 5, result: [15] },
]

/** The four list methods you use most, on the same list. */
export function ArrayFilm(): JSX.Element {
  return (
    <Film
      caption="Green boxes are the items it looked at. The list itself never changes."
      parts={[
        {
          title: "Four Ways Through a List",
          steps: [
            { run: "nums.map((n) => n * 2)", say: "Changes every item, which gives [2, 4, 6, 8, 10]." },
            { run: "nums.filter((n) => n > 2)", say: "Keeps the items that pass the test: [3, 4, 5]." },
            { run: "nums.find((n) => n > 2)", say: "Gives you the first match, 3, and stops looking." },
            { run: "nums.reduce((sum, n) => sum + n, 0)", say: "Adds each item to a total that starts at 0, which gives 15." },
          ],
          picture: (at) => {
            const { used, result } = arrayMoments[at]
            return (
              <div className={styles.lists} aria-hidden="true">
                <p>nums</p>
                <div>
                  {nums.map((n, i) => (
                    <span key={n} className={clsx(i < used && styles.used)}>
                      {n}
                    </span>
                  ))}
                </div>
                <p>What You Get</p>
                <div>
                  {result.map((n) => (
                    <span key={n} className={styles.now}>
                      {n}
                    </span>
                  ))}
                </div>
              </div>
            )
          },
        },
      ]}
    />
  )
}
