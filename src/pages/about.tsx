import type { JSX } from "react"
import Layout from "@theme/Layout"
import Heading from "@theme/Heading"
import CodeBlock from "@theme/CodeBlock"
import Link from "@docusaurus/Link"
import { useValleys } from "@site/src/components/Mountain/places"
import styles from "./about.module.css"

const REPO = "https://github.com/AbdulDevHub/Dev-Mountain"

const FOLDERS = [
  { name: "resources/", note: "Every page in the five valleys, one Markdown file each" },
  { name: "sidebars-resources.ts", note: "Which valley and category a page is in. The menu, homepage and map all follow it" },
  { name: "src/pages/", note: "The homepage, this page and About Me" },
  { name: "src/components/", note: "The mountain, the diagrams and the small tools inside pages" },
  { name: "docs/", note: "The how-to guides listed below" },
]

const GUIDES = [
  {
    label: "Writing",
    links: [
      { to: "/docs/tutorial-basics/create-a-document", label: "Create a Document" },
      { to: "/docs/tutorial-basics/create-a-page", label: "Create a Page" },
      { to: "/docs/tutorial-basics/markdown-features", label: "Markdown Features" },
      { to: "/docs/tutorial-basics/mdx", label: "MDX" },
    ],
  },
  {
    label: "Page Extras",
    links: [
      { to: "/docs/tutorial-basics/alerts", label: "Alerts" },
      { to: "/docs/tutorial-basics/codeblocks", label: "Code Blocks" },
      { to: "/docs/tutorial-basics/tabs", label: "Tabs" },
    ],
  },
  {
    label: "Running the Site",
    links: [
      { to: "/docs/tutorial-basics/deploy-your-site", label: "Deploy This Site" },
      { to: "/docs/tutorial-basics/create-a-blog-post", label: "Bring Back the Blog" },
      { to: "/docs/tutorial-extras/manage-docs-versions", label: "Manage Docs Versions" },
      { to: "/docs/tutorial-extras/translate-your-site", label: "Translate Your Site" },
    ],
  },
]

export default function About(): JSX.Element {
  const valleys = useValleys()
  const total = valleys.reduce((sum, valley) => sum + valley.count, 0)

  return (
    <Layout
      title="About"
      description="What Dev Mountain is, how its pages are organised, how the site is built with Docusaurus, and how to add or suggest a page."
    >
      <main className={`markdown ${styles.page}`}>
        <Heading as="h1" className={styles.title}>
          About Dev Mountain
        </Heading>
        <p className={styles.lede}>
          This is my developer handbook, published as a website. Every cheatsheet, guide and useful
          link I collect lands here instead of in scattered bookmarks and notes.
        </p>

        <Heading as="h2" id="how-it-is-organised">
          How It Is Organised
        </Heading>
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

        <Heading as="h2" id="who-keeps-it">
          Who Keeps It
        </Heading>
        <p>I'm Abdul Khan. My background, skills and projects are on a separate page.</p>
        <Link className={styles.button} to="/about-me">
          Read About Me
        </Link>

        <Heading as="h2" id="how-it-is-built">
          How It Is Built
        </Heading>
        <p>
          The site runs on <Link to="https://docusaurus.io/">Docusaurus</Link>, a tool that turns a
          folder of Markdown files into a fast website with search. There is no database: a page is a
          text file, and saving it updates the page.
        </p>
        <dl className={styles.folders}>
          {FOLDERS.map((folder) => (
            <div key={folder.name}>
              <dt>
                <code>{folder.name}</code>
              </dt>
              <dd>{folder.note}</dd>
            </div>
          ))}
        </dl>

        <Heading as="h3" id="run-it-locally">
          Run It Locally
        </Heading>
        <CodeBlock language="bash">{"yarn        # first time only\nyarn start  # opens http://localhost:3000"}</CodeBlock>
        <p>
          Pages refresh as you save. After changing <code>docusaurus.config.ts</code> or a sidebar
          file, stop the server and start it again.
        </p>

        <Heading as="h3" id="add-a-page">
          Add a Page
        </Heading>
        <ol>
          <li>
            Put a <code>.md</code> file in the matching folder, such as{" "}
            <code>resources/terminal-shell/</code>, with a title, description and tags at the top.
          </li>
          <li>
            Add it to <code>sidebars-resources.ts</code>. It then appears in the menu and as a marker
            on the mountain.
          </li>
          <li>
            Give it a picture: add a line to <code>scripts/make_icons.mjs</code> and run it.
          </li>
        </ol>

        <Heading as="h3" id="how-to-guides">
          How-To Guides
        </Heading>
        <div className={styles.guides}>
          {GUIDES.map((group) => (
            <section key={group.label}>
              <h4>{group.label}</h4>
              <ul>
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <p>
          For anything else, see the <Link to="https://docusaurus.io/docs">Docusaurus docs</Link> and
          the <Link to="https://mdxjs.com/">MDX docs</Link>.
        </p>

        <Heading as="h2" id="suggest-a-resource">
          Suggest a Resource
        </Heading>
        <p>
          Found a broken link, a mistake or something worth adding?{" "}
          <Link to={`${REPO}/issues`}>Open an issue on GitHub</Link>. Every page also has an “Edit
          this page” link at the bottom.
        </p>
      </main>
    </Layout>
  )
}
