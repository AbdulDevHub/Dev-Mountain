import { useState, type JSX } from "react"
import { contrast } from "./contrast"
import styles from "./styles.module.css"

const samples = [
  { label: "Pale Grey on White", text: "#aaaaaa", back: "#ffffff" },
  { label: "Dark Grey on White", text: "#595959", back: "#ffffff" },
  { label: "White on Orange", text: "#ffffff", back: "#f59e0b" },
  { label: "Black on Orange", text: "#000000", back: "#f59e0b" },
]

const levels = [
  { name: "Normal text", need: 4.5 },
  { name: "Large text, icons and borders", need: 3 },
]

/** Pick two colours and see whether people can read them. */
export default function ContrastChecker(): JSX.Element {
  const [text, setText] = useState(samples[0].text)
  const [back, setBack] = useState(samples[0].back)
  const ratio = contrast(text, back)
  /* Rounded down, so 4.49 never shows as a passing 4.5 */
  const shown = (Math.floor(ratio * 100) / 100).toFixed(2)

  let result = "Too faint. Many people will struggle to read this, and bright sun makes it worse."
  if (ratio >= 4.5) result = "Good for any text."
  else if (ratio >= 3) result = "Only for large text, icons and borders. Too faint for a paragraph."

  return (
    <section className={styles.panel} aria-label="Can People Read This?">
      <div className={styles.sample} style={{ color: text, background: back }}>
        <span className={styles.sampleBig}>Large Heading</span>
        <span>A normal line of text, like this one.</span>
      </div>
      <div className={styles.chips}>
        {samples.map((sample) => (
          <button
            key={sample.label}
            type="button"
            aria-pressed={sample.text === text && sample.back === back}
            onClick={() => {
              setText(sample.text)
              setBack(sample.back)
            }}
          >
            {sample.label}
          </button>
        ))}
      </div>
      <div className={styles.fields}>
        <label className={styles.field}>
          <span className={styles.question}>Text: {text}</span>
          <input type="color" value={text} onChange={(event) => setText(event.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.question}>Background: {back}</span>
          <input type="color" value={back} onChange={(event) => setBack(event.target.value)} />
        </label>
      </div>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">For</th>
            <th scope="col">Needs</th>
            <th scope="col">This Is {shown}</th>
          </tr>
        </thead>
        <tbody>
          {levels.map(({ name, need }) => (
            <tr key={name}>
              <td>{name}</td>
              <td>{need}</td>
              <td>{ratio >= need ? "Pass" : <span className={styles.slow}>Fail</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.verdict} aria-live="polite">
        {result}
      </p>
    </section>
  )
}
