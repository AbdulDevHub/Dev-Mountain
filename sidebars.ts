import type { SidebarsConfig } from "@docusaurus/plugin-content-docs"

/** The menu of the Docusaurus Guide (docs/). The same list, with notes, is in docs/docusaurus-guide.mdx. */
const sidebars: SidebarsConfig = {
  guideSidebar: [
    { type: "link", label: "About", href: "/about" },
    { type: "doc", id: "docusaurus-guide" },
    {
      type: "category",
      label: "Add Something",
      collapsed: false,
      items: [
        "tutorial-basics/create-a-document",
        "tutorial-basics/create-a-page",
        "tutorial-basics/what-is-where",
      ],
    },
    {
      type: "category",
      label: "Write the Page",
      collapsed: false,
      items: [
        "tutorial-basics/markdown-features",
        "tutorial-basics/alerts",
        "tutorial-basics/codeblocks",
        "tutorial-basics/tabs",
        "tutorial-basics/mdx",
      ],
    },
    {
      type: "category",
      label: "Run the Site",
      collapsed: false,
      items: [
        "tutorial-basics/deploy-your-site",
        "tutorial-basics/create-a-blog-post",
        "tutorial-extras/manage-docs-versions",
        "tutorial-extras/translate-your-site",
      ],
    },
  ],
}

export default sidebars
