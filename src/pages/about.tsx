import type { JSX } from "react"
import Layout from "@theme/Layout"
import Heading from "@theme/Heading"
import Link from "@docusaurus/Link"
import { HtmlClassNameProvider } from "@docusaurus/theme-common"
import Cave from "@site/src/components/Cave"
import { Flow } from "@site/src/components/Diagrams"
import ValleyList, { PageCount } from "@site/src/components/ValleyList"
import styles from "./about.module.css"

const REPO = "https://github.com/AbdulDevHub/Dev-Mountain"

export default function About(): JSX.Element {
  return (
    <HtmlClassNameProvider className="cave-page">
      <Layout
        title="About"
        description="What Dev Mountain is, how its pages are organised, how the site is built with Docusaurus, and how to add or suggest a page."
      >
        <main>
          <Cave
            left={{ to: "/about-me", label: "About Me", note: "Who I am and what I have built" }}
            right={{ to: "/docs/docusaurus-guide", label: "Docusaurus Guide", note: "How to run and change this site" }}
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
                <PageCount />. Each one is a refresher for something I learned once and will forget again.
              </div>
              <p>The basics come first, in plain words. The fine print is folded away.</p>
              <ValleyList />

              <Heading as="h2" id="how-it-is-built">
                How It Is Built
              </Heading>
              <div className="lead">
                There is no database. Each page is a text file, and{" "}
                <Link to="https://docusaurus.io/">Docusaurus</Link> turns the files into this website.
              </div>
              <Flow
                play
                steps={[
                  { title: "Text Files", note: "One for each page" },
                  { title: "Docusaurus", note: "Adds the menu, the search and the look" },
                  { title: "This Website", note: "Published each time I save a change to GitHub" },
                ]}
                caption="From a file to this page"
              />
              <Link className={styles.button} to="/docs/docusaurus-guide">
                Open the Docusaurus Guide
              </Link>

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
