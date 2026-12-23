import type { JSX } from "react"
import Layout from "@theme/Layout"
import Mountain from "@site/src/components/Mountain"
import TryIt from "@site/src/components/TryIt"

export default function Home(): JSX.Element {
  return (
    <Layout
      title="Developer cheatsheets and guides"
      description="Developer cheatsheets, guides and curated links for web development, AI agents, system design, terminal tools and DevOps."
      wrapperClassName="home"
    >
      <main>
        <Mountain lede="Every cheatsheet, guide and link I keep, mapped onto five trails. Drag the mountain and pick a marker, or scroll to walk round it." />
        <TryIt />
      </main>
    </Layout>
  )
}
