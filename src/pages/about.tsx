import type { JSX } from "react"
import Layout from "@theme/Layout"
import Heading from "@theme/Heading"
import CodeBlock from "@theme/CodeBlock"
import Link from "@docusaurus/Link"
import { HtmlClassNameProvider } from "@docusaurus/theme-common"
import Cave, { GuideLinks } from "@site/src/components/Cave"
import { useValleys } from "@site/src/components/Mountain/places"
import styles from "./about.module.css"

const REPO = "https://github.com/AbdulDevHub/Dev-Mountain"

const FOLDERS = [
  { name: "resources/", note: "Every page in the five valleys, one Markdown file each" },
  { name: "sidebars-resources.ts", note: "Which valley and category a page is in. The menu, homepage and map all follow it" },
  { name: "src/pages/", note: "The homepage, this page and About Me" },
  { name: "src/components/", note: "The mountain, this cave, the diagrams and the small tools inside pages" },
  { name: "docs/", note: "The how-to guides above" },
]

const GUIDES = [
  {
    label: "Writing",
    links: [
      { to: "/docs/tutorial-basics/create-a-document", label: "Create a Document", note: "Add a resource page or a guide" },
      { to: "/docs/tutorial-basics/create-a-page", label: "Create a Page", note: "Add a standalone page, like this one" },
      { to: "/docs/tutorial-basics/markdown-features", label: "Markdown Features", note: "Titles, links, pictures and code" },
      { to: "/docs/tutorial-basics/mdx", label: "MDX", note: "Put React components inside a page" },
    ],
  },
  {
    label: "Page Extras",
    links: [
      { to: "/docs/tutorial-basics/alerts", label: "Alerts", note: "Coloured boxes for notes and warnings" },
      { to: "/docs/tutorial-basics/codeblocks", label: "Code Blocks", note: "Titles and colours for code" },
      { to: "/docs/tutorial-basics/tabs", label: "Tabs", note: "Several versions in one place" },
    ],
  },
  {
    label: "Running the Site",
    links: [
      { to: "/docs/tutorial-basics/deploy-your-site", label: "Deploy This Site", note: "Build it and put it online" },
      { to: "/docs/tutorial-basics/create-a-blog-post", label: "Bring Back the Blog", note: "Switch it on again and write a post" },
      { to: "/docs/tutorial-extras/manage-docs-versions", label: "Manage Docs Versions", note: "Keep an old edition of the pages" },
      { to: "/docs/tutorial-extras/translate-your-site", label: "Translate Your Site", note: "Offer the site in another language" },
    ],
  },
]
const GUIDE_COUNT = GUIDES.reduce((sum, group) => sum + group.links.length, 0)

export default function About(): JSX.Element {
  const valleys = useValleys()
  const total = valleys.reduce((sum, valley) => sum + valley.count, 0)

  return (
    <HtmlClassNameProvider className="cave-page">
      <Layout
        title="About"
        description="What Dev Mountain is, how its pages are organised, how the site is built with Docusaurus, and how to add or suggest a page."
      >
        <main>
          <Cave
            left={{ to: "/about-me", label: "About Me", note: "Who I am and what I have built" }}
            right={{ to: "#docusaurus-guide", label: "Docusaurus Guide", note: `${GUIDE_COUNT} how-tos for running this site` }}
          >
            <Heading as="h1" className={styles.title}>
              About Dev Mountain
            </Heading>
            <p className={styles.lede}>
              My developer handbook, published as a website: every cheatsheet, guide and useful link I
              collect, in one place.
            </p>
          </Cave>

          <div className={styles.passage}>
            <div className={`markdown ${styles.page}`}>
              <Heading as="h2" id="how-it-is-organised">
                How It Is Organised
              </Heading>
              <div className="lead">
                {total} pages in {valleys.length} valleys. Each one is a refresher for something I learned
                once and will forget again.
              </div>
              <p>The basics come first, in plain words. The fine print is folded away.</p>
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

              <Heading as="h2" id="docusaurus-guide">
                Docusaurus Guide
              </Heading>
              <div className="lead">
                <Link to="https://docusaurus.io/">Docusaurus</Link> turns a folder of text files into this
                website. There is no database: save a file and its page updates.
              </div>
              {GUIDES.map((group) => (
                <section key={group.label} className={styles.group}>
                  <Heading as="h3" id={group.label.toLowerCase().replaceAll(" ", "-")}>
                    {group.label}
                  </Heading>
                  <GuideLinks links={group.links} />
                </section>
              ))}
              <p className={styles.more}>
                For anything else, see the <Link to="https://docusaurus.io/docs">Docusaurus docs</Link> and
                the <Link to="https://mdxjs.com/">MDX docs</Link>.
              </p>

              <Heading as="h2" id="how-it-is-built">
                Work on the Site
              </Heading>
              <div className="lead">Start it on your computer, change a file, and watch the page refresh.</div>

              <Heading as="h3" id="run-it-locally">
                Run It Locally
              </Heading>
              <CodeBlock language="bash">{"yarn        # first time only\nyarn start  # opens http://localhost:3000"}</CodeBlock>
              <p>
                After changing <code>docusaurus.config.ts</code> or a sidebar file, stop the server and start
                it again.
              </p>

              <Heading as="h3" id="add-a-page">
                Add a Resource Page
              </Heading>
              <ol className={styles.steps}>
                <li>
                  <strong>Write it.</strong> Put a <code>.md</code> file in the matching folder, such as{" "}
                  <code>resources/terminal-shell/</code>, with a title, description and tags at the top.
                </li>
                <li>
                  <strong>List it.</strong> Add it to <code>sidebars-resources.ts</code>. It then shows up in
                  the menu and as a marker on the mountain.
                </li>
                <li>
                  <strong>Give it a picture.</strong> Add a line to <code>scripts/make_icons.mjs</code> and run
                  it.
                </li>
              </ol>

              <Heading as="h3" id="what-is-where">
                What Is Where
              </Heading>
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

              <Heading as="h2" id="suggest-a-resource">
                Suggest a Resource
              </Heading>
              <div className="lead">Found a broken link, a mistake or something worth adding? Tell me on GitHub.</div>
              <Link className={styles.button} to={`${REPO}/issues`}>
                Open an Issue
              </Link>
              <p className={styles.more}>
                To fix something yourself, use the “Edit this page” link at the bottom of any resource page.
              </p>
            </div>
          </div>
        </main>
      </Layout>
    </HtmlClassNameProvider>
  )
}
