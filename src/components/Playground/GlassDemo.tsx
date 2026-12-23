import { useState, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import styles from "./styles.module.css"

/** Slide the blur and tint to make frosted glass, and copy the CSS. */
export default function GlassDemo(): JSX.Element {
  const [blur, setBlur] = useState(10)
  const [tint, setTint] = useState(25)
  const background = `rgb(255 255 255 / ${tint}%)`
  const css = `.glass {
  background: ${background};
  -webkit-backdrop-filter: blur(${blur}px); /* older iPhones and Macs */
  backdrop-filter: blur(${blur}px);
  border: 1px solid rgb(255 255 255 / 40%);
  border-radius: 20px;
  box-shadow: 0 8px 32px rgb(0 0 0 / 25%);
}`

  return (
    <section className={styles.panel} aria-label="Make Frosted Glass">
      <div className={styles.fields}>
        <label className={styles.field}>
          Blur: {blur}px
          <input type="range" min={0} max={30} value={blur} onChange={(event) => setBlur(Number(event.target.value))} />
        </label>
        <label className={styles.field}>
          White Tint: {tint}%
          <input type="range" min={0} max={90} value={tint} onChange={(event) => setTint(Number(event.target.value))} />
        </label>
      </div>
      <div className={styles.glassStage}>
        <div className={styles.glass} style={{ background, backdropFilter: `blur(${blur}px)`, WebkitBackdropFilter: `blur(${blur}px)` }}>
          Glass Card
        </div>
      </div>
      <CodeBlock language="css">{css}</CodeBlock>
    </section>
  )
}
