import { day, night } from "./src/prism"
import type { Config } from "@docusaurus/types"
import type * as Preset from "@docusaurus/preset-classic"

const config: Config = {
  title: "Dev Mountain",
  tagline: "A developer handbook you can climb",
  favicon: "img/favicon.svg",

  url: "https://dev-mountain.vercel.app",
  baseUrl: "/",
  trailingSlash: false,

  organizationName: "AbdulDevHub",
  projectName: "Dev-Mountain",

  future: {
    v4: true,
    faster: true,
  },

  onBrokenLinks: "throw",

  headTags: [
    {
      // Google Search Console ownership check: keep it, or the site loses verification.
      tagName: "meta",
      attributes: {
        name: "google-site-verification",
        content: "PbpFIeUc3HJ4rc6BuDxcwuYPf5G3Edn3kwVq9HHLPC4",
      },
    },
    {
      tagName: "script",
      attributes: { type: "application/ld+json" },
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "Dev Mountain",
        url: "https://dev-mountain.vercel.app",
        description:
          "Developer cheatsheets, guides and curated links for web, AI, system design, terminal and DevOps.",
        author: {
          "@type": "Person",
          name: "Abdul Khan",
          url: "https://github.com/AbdulDevHub",
        },
        potentialAction: {
          "@type": "SearchAction",
          target: "https://dev-mountain.vercel.app/search?q={search_term_string}",
          "query-input": "required name=search_term_string",
        },
      }),
    },
  ],

  markdown: {
    hooks: {
      onBrokenMarkdownLinks: "warn",
    },
    mermaid: true,
    mdx1Compat: {
      comments: true,
      admonitions: true,
      headingIds: true,
    },
  },
  themes: [
    "@docusaurus/theme-mermaid",
    [
      require.resolve("@easyops-cn/docusaurus-search-local"),
      {
        hashed: true,
        indexDocs: true,
        indexBlog: false,
        docsRouteBasePath: "/resources",
        language: ["en"],
      },
    ],
  ],

  i18n: {
    defaultLocale: "en",
    locales: ["en"],
  },

  presets: [
    [
      "classic",
      {
        docs: {
          sidebarPath: "./sidebars.ts",
          editUrl: "https://github.com/AbdulDevHub/Dev-Mountain/tree/main/",
          showLastUpdateTime: true,
        },
        blog: false,
        theme: {
          customCss: [
            require.resolve("@fontsource-variable/gabarito"),
            require.resolve("@fontsource-variable/atkinson-hyperlegible-next"),
            require.resolve("@fontsource-variable/atkinson-hyperlegible-mono"),
            "./src/css/custom.css",
          ],
        },
        sitemap: {
          lastmod: "date",
          changefreq: null,
          priority: null,
          ignorePatterns: ["/tags/**", "/search"],
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    "./plugins/page-index.ts",
    [
      "@docusaurus/plugin-content-docs",
      {
        id: "resources",
        path: "resources",
        routeBasePath: "resources",
        sidebarPath: "./sidebars-resources.ts",
        editUrl: "https://github.com/AbdulDevHub/Dev-Mountain/tree/main/",
        showLastUpdateTime: true,
      },
    ],
  ],

  themeConfig: {
    image: "img/social-card.png",
    metadata: [
      {
        name: "keywords",
        content:
          "developer cheatsheets, programming guides, web development, AI agents, system design, terminal commands, devops, docusaurus",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "author", content: "Abdul Khan" },
    ],
    colorMode: {
      respectPrefersColorScheme: true,
    },
    // There is no bar across the top (see src/theme/Navbar). These items fill the phone menu on reading pages.
    navbar: {
      items: [
        // The five valleys (from sidebars-resources.ts) and About: src/components/SiteTabs
        { type: "custom-tabs", position: "left" },
        {
          href: "https://github.com/AbdulDevHub/Dev-Mountain",
          html: '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg><span>GitHub</span>',
          className: "navbar-github",
          position: "right",
        },
      ],
    },
    footer: {
      style: "dark",
      links: [
        {
          title: "Handbook",
          items: [
            {
              label: "All Resources",
              to: "/resources",
            },
            {
              label: "Learning Platforms",
              to: "/resources/references-knowledge/learning-platforms",
            },
          ],
        },
        {
          title: "Projects",
          items: [
            {
              label: "Agent Skills Factory",
              href: "https://github.com/AbdulDevHub/Agent-Skills-Factory",
            },
            {
              label: "AbdulDevHub on GitHub",
              href: "https://github.com/AbdulDevHub",
            },
          ],
        },
        {
          title: "More",
          items: [
            {
              label: "About Dev Mountain",
              to: "/about",
            },
            {
              label: "About Me",
              to: "/about-me",
            },
            {
              label: "Docusaurus Guide",
              to: "/docs/docusaurus-guide",
            },
            {
              label: "GitHub",
              href: "https://github.com/AbdulDevHub/Dev-Mountain",
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Dev Mountain by Abdul Khan. Built with Docusaurus.`,
    },
    prism: {
      theme: day,
      darkTheme: night,
      additionalLanguages: ["bash", "batch", "docker", "groovy", "java", "nginx", "powershell", "scss", "sql", "toml"],
    },
  } satisfies Preset.ThemeConfig,
}

export default config
