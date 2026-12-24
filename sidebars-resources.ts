import type { SidebarsConfig } from "@docusaurus/plugin-content-docs"

/**
 * Pages are grouped as valley > category > page. Each valley gets its own landing page at
 * /resources/valleys/<slug>.
 * The homepage, its tabs and the phone menu are all built from this file.
 */
const sidebars: SidebarsConfig = {
  resourcesSidebar: [
    {
      type: "doc",
      id: "index",
    },

    // =========================
    // Code Valley
    // =========================
    {
      type: "category",
      label: "Code",
      collapsed: true,
      link: {
        type: "generated-index",
        slug: "/valleys/code",
        title: "Code",
        description:
          "Languages, frameworks, UI and testing: everything for writing the app itself.",
      },
      items: [
        {
          type: "category",
          label: "Web Fundamentals",
          collapsed: true,
          items: [
            { type: "doc", id: "web-fundamentals/html-quick-reference" },
            { type: "doc", id: "web-fundamentals/css-quick-reference" },
            { type: "doc", id: "web-fundamentals/sass-cheatsheet" },
            { type: "doc", id: "web-fundamentals/javascript-quick-reference" },
            { type: "doc", id: "web-fundamentals/typescript-quick-reference" },
            { type: "doc", id: "web-fundamentals/tailwind-cheatsheet" },
          ],
        },
        {
          type: "category",
          label: "Programming Languages",
          collapsed: true,
          items: [
            { type: "doc", id: "programming-languages/python-quick-reference" },
            { type: "doc", id: "programming-languages/java-quick-reference" },
            { type: "doc", id: "programming-languages/c-pointers" },
            { type: "doc", id: "programming-languages/swift" },
            { type: "doc", id: "programming-languages/go" },
            { type: "doc", id: "programming-languages/sql" },
            { type: "doc", id: "programming-languages/pandas" },
            { type: "doc", id: "programming-languages/uv-python" },
          ],
        },
        {
          type: "category",
          label: "Frameworks & Libraries",
          collapsed: true,
          items: [
            { type: "doc", id: "frameworks-libraries/react" },
            { type: "doc", id: "frameworks-libraries/nextjs" },
            { type: "doc", id: "frameworks-libraries/redux" },
            { type: "doc", id: "frameworks-libraries/angular" },
            { type: "doc", id: "frameworks-libraries/react-native" },
            { type: "doc", id: "frameworks-libraries/firebase" },
            { type: "doc", id: "frameworks-libraries/nestjs" },
            { type: "doc", id: "frameworks-libraries/django" },
            { type: "doc", id: "frameworks-libraries/electronjs" },
            { type: "doc", id: "frameworks-libraries/threejs" },
            { type: "doc", id: "frameworks-libraries/gsap" },
            {
              type: "doc",
              id: "frameworks-libraries/frontend-frameworks-comparison",
            },
            {
              type: "doc",
              id: "frameworks-libraries/backend-frameworks-comparison",
            },
          ],
        },
        {
          type: "category",
          label: "Design & UI",
          collapsed: true,
          items: [
            { type: "doc", id: "design-ui/ui-libraries-and-animation" },
            { type: "doc", id: "design-ui/ui-motion-and-inspiration" },
            { type: "doc", id: "design-ui/ux-research" },
          ],
        },
        {
          type: "category",
          label: "Quality, Testing & Performance",
          collapsed: true,
          items: [
            { type: "doc", id: "quality-testing-performance/software-testing" },
            { type: "doc", id: "quality-testing-performance/accessibility-tools" },
            {
              type: "doc",
              id: "quality-testing-performance/seo-performance-basics",
            },
          ],
        },
      ],
    },

    // =========================
    // Computer Science Valley
    // =========================
    {
      type: "category",
      label: "Computer Science",
      collapsed: true,
      link: {
        type: "generated-index",
        slug: "/valleys/computer-science",
        title: "Computer Science",
        description:
          "Data structures, algorithms, system design, theory and maths, for interviews and for building things that scale.",
      },
      items: [
        {
          type: "category",
          label: "Computer Science Concepts",
          collapsed: true,
          items: [
            { type: "doc", id: "cs-concepts/big-o-coding-interviews" },
            { type: "doc", id: "cs-concepts/data-structures" },
            { type: "doc", id: "cs-concepts/recursion-fundamentals" },
            { type: "doc", id: "cs-concepts/two-pointers-sliding-window" },
            { type: "doc", id: "cs-concepts/sorting-algorithms" },
            { type: "doc", id: "cs-concepts/design-patterns" },
            { type: "doc", id: "cs-concepts/software-design-principles" },
            { type: "doc", id: "cs-concepts/uml-diagrams" },
            { type: "doc", id: "cs-concepts/regex-cheatsheet" },
          ],
        },
        {
          type: "category",
          label: "Algorithms",
          collapsed: true,
          items: [
            { type: "doc", id: "algorithms/divide-and-conquer" },
            { type: "doc", id: "algorithms/greedy-algorithms" },
            { type: "doc", id: "algorithms/dynamic-programming" },
            { type: "doc", id: "algorithms/backtracking" },
            { type: "doc", id: "algorithms/graph-algorithms" },
            { type: "doc", id: "algorithms/shortest-paths" },
            { type: "doc", id: "algorithms/network-flow" },
            { type: "doc", id: "algorithms/hard-problems-np" },
            { type: "doc", id: "algorithms/balanced-trees-and-hashing" },
          ],
        },
        {
          type: "category",
          label: "System Design",
          collapsed: true,
          items: [
            { type: "doc", id: "system-design/system-design-fundamentals" },
            { type: "doc", id: "system-design/computer-and-network-fundamentals" },
            { type: "doc", id: "system-design/how-networks-work" },
            { type: "doc", id: "system-design/api-design-fundamentals" },
            { type: "doc", id: "system-design/graphql" },
            { type: "doc", id: "system-design/database-selection-guide" },
            { type: "doc", id: "system-design/database-design" },
            { type: "doc", id: "system-design/transactions-and-indexes" },
            { type: "doc", id: "system-design/scaling-databases" },
            { type: "doc", id: "system-design/system-reliability-and-metrics" },
            { type: "doc", id: "system-design/hld-lld-video-streaming-case-study" },
            { type: "doc", id: "system-design/booking-system-case-study" },
            { type: "doc", id: "system-design/chat-app-case-study" },
          ],
        },
        {
          type: "category",
          label: "Systems Programming",
          collapsed: true,
          items: [
            { type: "doc", id: "systems-programming/how-a-cpu-works" },
            { type: "doc", id: "systems-programming/processes-and-pipes" },
            { type: "doc", id: "systems-programming/parallel-programming" },
            { type: "doc", id: "systems-programming/openmp-and-mpi" },
            { type: "doc", id: "systems-programming/gpu-programming" },
          ],
        },
        {
          type: "category",
          label: "Theory",
          collapsed: true,
          items: [
            { type: "doc", id: "cs-theory/proofs-and-induction" },
            { type: "doc", id: "cs-theory/finite-automata" },
            { type: "doc", id: "cs-theory/computability" },
          ],
        },
        {
          type: "category",
          label: "Maths",
          collapsed: true,
          items: [
            { type: "doc", id: "maths/calculus" },
            { type: "doc", id: "maths/linear-algebra" },
            { type: "doc", id: "maths/probability" },
          ],
        },
      ],
    },

    // =========================
    // AI Valley
    // =========================
    {
      type: "category",
      label: "AI",
      collapsed: true,
      link: {
        type: "generated-index",
        slug: "/valleys/ai",
        title: "AI",
        description:
          "Prompting, agents and local models, plus how machine learning and classic AI work underneath.",
      },
      items: [
        {
          type: "category",
          label: "Working With AI",
          collapsed: true,
          items: [
            { type: "doc", id: "ai-systems/ai-agents-for-beginners-openclaw" },
            { type: "doc", id: "ai-systems/prompt-engineering-fundamentals" },
            { type: "doc", id: "ai-systems/ai-architecture-workflow" },
            { type: "doc", id: "ai-systems/agent-skills" },
            { type: "doc", id: "ai-systems/rag-fundamentals" },
            { type: "doc", id: "ai-systems/langgraph" },
            { type: "doc", id: "ai-systems/mcp-fundamentals" },
            { type: "doc", id: "ai-systems/mcp-security" },
            { type: "doc", id: "ai-systems/local-model-guide" },
            { type: "doc", id: "ai-systems/fast-llm-decisions" },
            { type: "doc", id: "ai-systems/copying-network-requests-for-ai" },
            { type: "doc", id: "ai-systems/ai-factory-infrastructure" },
          ],
        },
        {
          type: "category",
          label: "Machine Learning",
          collapsed: true,
          items: [
            { type: "doc", id: "machine-learning/machine-learning-basics" },
            { type: "doc", id: "machine-learning/classic-ml-models" },
            { type: "doc", id: "machine-learning/neural-networks" },
            { type: "doc", id: "machine-learning/pytorch" },
            { type: "doc", id: "machine-learning/image-models-cnn" },
            { type: "doc", id: "machine-learning/sequence-and-generative-models" },
            { type: "doc", id: "machine-learning/reinforcement-learning" },
          ],
        },
        {
          type: "category",
          label: "Classic AI",
          collapsed: true,
          items: [
            { type: "doc", id: "classic-ai/search-and-heuristics" },
            { type: "doc", id: "classic-ai/game-trees" },
            { type: "doc", id: "classic-ai/constraint-satisfaction" },
            { type: "doc", id: "classic-ai/logic-and-proofs-in-ai" },
            { type: "doc", id: "classic-ai/reasoning-with-uncertainty" },
          ],
        },
      ],
    },

    // =========================
    // Tools Valley
    // =========================
    {
      type: "category",
      label: "Tools",
      collapsed: true,
      link: {
        type: "generated-index",
        slug: "/valleys/tools",
        title: "Tools",
        description:
          "The terminal, Git, editors, scripts, servers and security: everything around the code.",
      },
      items: [
        {
          type: "category",
          label: "Terminal & Shell",
          collapsed: true,
          items: [
            { type: "doc", id: "terminal-shell/linux" },
            { type: "doc", id: "terminal-shell/linux-terminal-tools" },
            { type: "doc", id: "terminal-shell/macos-terminal" },
            { type: "doc", id: "terminal-shell/powershell" },
            { type: "doc", id: "terminal-shell/windows-cmd-commands" },
            { type: "doc", id: "terminal-shell/terminal-commands" },
            { type: "doc", id: "terminal-shell/terminal-themes" },
            { type: "doc", id: "terminal-shell/vim" },
            { type: "doc", id: "terminal-shell/git-commands" },
          ],
        },
        {
          type: "category",
          label: "Tools & Workflow",
          collapsed: true,
          items: [
            { type: "doc", id: "tools-workflow/vscode-setup" },
            { type: "doc", id: "tools-workflow/pnpm-guide" },
            { type: "doc", id: "tools-workflow/commit-lint-guide" },
            { type: "doc", id: "tools-workflow/github-label-setup" },
            { type: "doc", id: "tools-workflow/wsl-dev-setup" },
            { type: "doc", id: "tools-workflow/git-cheatsheet" },
            { type: "doc", id: "tools-workflow/github-agents-tab" },
            { type: "doc", id: "tools-workflow/tooling-config-cheatsheet" },
            { type: "doc", id: "tools-workflow/home-directory-map" },
            { type: "doc", id: "tools-workflow/chmod-and-file-mode-basics" },
            { type: "doc", id: "tools-workflow/windows-file-attributes" },
            { type: "doc", id: "tools-workflow/chainner-batch-upscaling" },
            { type: "doc", id: "tools-workflow/publishing-npm-packages" },
          ],
        },
        {
          type: "category",
          label: "Scripting & Automation",
          collapsed: true,
          items: [
            { type: "doc", id: "scripting-automation/frontend-snippets" },
            { type: "doc", id: "scripting-automation/python-scripts" },
            { type: "doc", id: "scripting-automation/browser-console-scripts" },
            { type: "doc", id: "scripting-automation/understanding-the-shebang" },
          ],
        },
        {
          type: "category",
          label: "Infrastructure & DevOps",
          collapsed: true,
          items: [
            { type: "doc", id: "infrastructure-devops/nginx" },
            { type: "doc", id: "infrastructure-devops/your-own-server" },
            { type: "doc", id: "infrastructure-devops/aws" },
            { type: "doc", id: "infrastructure-devops/aws-solutions-architect" },
            { type: "doc", id: "infrastructure-devops/jenkins" },
            { type: "doc", id: "infrastructure-devops/data-engineering" },
          ],
        },
        {
          type: "category",
          label: "Security & Privacy",
          collapsed: true,
          items: [
            { type: "doc", id: "security-privacy/learn-cybersecurity" },
            { type: "doc", id: "security-privacy/check-your-own-network" },
            { type: "doc", id: "security-privacy/ubol-custom-filters" },
            { type: "doc", id: "security-privacy/android-private-dns" },
            { type: "doc", id: "security-privacy/network-chuck-hacking-guide" },
          ],
        },
        {
          type: "category",
          label: "Getting Started",
          collapsed: true,
          items: [
            { type: "doc", id: "getting-started/docusaurus-syntax-reference" },
            { type: "doc", id: "getting-started/docusaurus-react-mdx-reference" },
            { type: "doc", id: "getting-started/markdown-cheatsheet" },
          ],
        },
      ],
    },

    // =========================
    // Life & Career Valley
    // =========================
    {
      type: "category",
      label: "Life & Career",
      collapsed: true,
      link: {
        type: "generated-index",
        slug: "/valleys/life-and-career",
        title: "Life & Career",
        description:
          "Learning, roles, project management, money and digital media, including topics outside development.",
      },
      items: [
        {
          type: "category",
          label: "References & Knowledge",
          collapsed: true,
          items: [
            { type: "doc", id: "references-knowledge/learning-platforms" },
            { type: "doc", id: "references-knowledge/research-and-essays" },
            { type: "doc", id: "references-knowledge/asset-filenames" },
            {
              type: "doc",
              id: "references-knowledge/swe-roles-and-specializations",
            },
            { type: "doc", id: "references-knowledge/web-monetization" },
            { type: "doc", id: "references-knowledge/halal-investing" },
          ],
        },
        {
          type: "category",
          label: "Digital Media",
          collapsed: true,
          items: [
            { type: "doc", id: "digital-media/tech-ethics" },
            { type: "doc", id: "digital-media/media-theory" },
            { type: "doc", id: "digital-media/game-design" },
            { type: "doc", id: "digital-media/immersive-media" },
          ],
        },
        {
          type: "category",
          label: "Project Management",
          collapsed: true,
          items: [
            { type: "doc", id: "project-management/scrum" },
            { type: "doc", id: "project-management/agile" },
          ],
        },
      ],
    },
  ],
}

export default sidebars
