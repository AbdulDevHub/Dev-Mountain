import { useState, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import styles from "./styles.module.css"

const cut = (text: string, most: number): string =>
  text.length > most ? `${text.slice(0, most).trimEnd()}...` : text

const escape = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

const TITLE = 60
const ABOUT = 155

/** Type a title and description and see roughly how a shared link and a search result look. */
export default function SharePreview(): JSX.Element {
  const [title, setTitle] = useState("Easy Sourdough Bread for Beginners")
  const [about, setAbout] = useState("Bake your first loaf this weekend with four ingredients and no mixer.")
  const [image, setImage] = useState(true)

  let result = "Looks good: short enough to fit, with a picture to catch the eye."
  if (!title.trim()) result = "No title. People see a bare address, and few will click it."
  else if (!about.trim()) result = "No description. Google picks some text from your page instead."
  else if (title.length > TITLE) result = `The title is over ${TITLE} characters, so the end will probably be cut off.`
  else if (about.length > ABOUT) result = `The description is over ${ABOUT} characters, so the end will probably be cut off.`
  else if (!image) result = "It works, but a link without a picture is easy to scroll past."

  const tags = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(about)}" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(about)}" />`,
    ...(image
      ? [
          `<meta property="og:image" content="https://example.com/bread.jpg" />`,
          `<meta name="twitter:card" content="summary_large_image" />`,
        ]
      : []),
  ]

  return (
    <section className={styles.panel} aria-label="Preview Your Link">
      <label className={styles.field}>
        <span className={styles.question}>Title</span>
        <input type="text" value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label className={styles.field}>
        <span className={styles.question}>Description</span>
        <textarea rows={2} value={about} onChange={(event) => setAbout(event.target.value)} />
      </label>
      <div className={styles.chips}>
        <button type="button" aria-pressed={image} onClick={() => setImage(!image)}>
          Picture
        </button>
      </div>
      <div className={styles.fields}>
        <div>
          <p className={styles.question}>Shared in a Chat</p>
          <div className={styles.card}>
            {image && <div className={styles.cardImage}>1200 x 630 picture</div>}
            <div className={styles.cardText}>
              <span className={styles.small}>example.com</span>
              <strong>{title.trim() ? cut(title, TITLE) : "example.com/bread"}</strong>
              <span>{cut(about, ABOUT)}</span>
            </div>
          </div>
        </div>
        <div>
          <p className={styles.question}>On Google</p>
          <div className={styles.card}>
            <div className={styles.cardText}>
              <span className={styles.small}>example.com/bread</span>
              <strong className={styles.cardLink}>{title.trim() ? cut(title, TITLE) : "example.com/bread"}</strong>
              <span>{about.trim() ? cut(about, ABOUT) : "Some text Google picked from the page..."}</span>
            </div>
          </div>
        </div>
      </div>
      <p className={styles.verdict} aria-live="polite">
        {result}
      </p>
      <CodeBlock language="html">{tags.join("\n")}</CodeBlock>
    </section>
  )
}
