import type { JSX } from "react"
import Layout from "@theme/Layout"
import Heading from "@theme/Heading"
import Link from "@docusaurus/Link"
import { useValleys } from "@site/src/components/Mountain/places"
import styles from "./about.module.css"

export default function About(): JSX.Element {
  const valleys = useValleys()
  const total = valleys.reduce((sum, valley) => sum + valley.count, 0)

  return (
    <Layout
      title="About"
      description="What Dev Mountain is, how its pages are organised, and how to suggest a resource."
    >
      <main className={`markdown ${styles.page}`}>
        <Heading as="h1" className={styles.title}>
          About Dev Mountain
        </Heading>
        <p className={styles.lede}>
          This is my developer handbook, published as a website. Every cheatsheet, guide and useful
          link I collect lands here instead of in scattered bookmarks and notes.
        </p>

        <Heading as="h2">How It Is Organised</Heading>
        <p>
          All {total} pages sit in {valleys.length} valleys. Each page is a refresher for a topic I
          have learned once and will forget again, so it starts with the basics in plain words and
          keeps the fine print folded away.
        </p>
        <ul className={styles.valleys}>
          {valleys.map((valley) => (
            <li key={valley.slug}>
              <Link className={styles.valley} to={valley.to}>
                <span className={styles.name}>{valley.label}</span>
                <span className={styles.note}>{valley.description}</span>
                <span className={styles.count}>{valley.count} pages</span>
              </Link>
            </li>
          ))}
        </ul>

        <Heading as="h2">Who Keeps It</Heading>
        <p>
          I'm Abdul Khan. My background, skills and projects are on a separate page.
        </p>
        <Link className={styles.button} to="/about-me">
          Read About Me
        </Link>

        <Heading as="h2">Suggest a Resource</Heading>
        <p>
          Found a broken link, a mistake or something worth adding?{" "}
          <Link to="https://github.com/AbdulDevHub/Dev-Mountain/issues">Open an issue on GitHub</Link>.
          Every page also has an “Edit this page” link at the bottom.
        </p>
      </main>
    </Layout>
  )
}
