/**
 * Collects one icon per resource page and per category, for the tiles on the valley pages and homepage.
 *
 *     node scripts/make_icons.mjs
 *
 * New page or category? Add a line below and run it. Without a line a page gets a plain mountain icon, and a guide a plain page.
 * Logos: Simple Icons (CC0). Other icons: Lucide (ISC). Writes src/components/PageTiles/icons.json,
 * src/components/SiteLinks/icons.json for the buttons that open other websites, and
 * src/components/Cave/icons.json for the how-to guides.
 *
 * "si:react" is a logo in its brand colour, "react #123456" a Lucide icon on a colour of your choice,
 * and a plain name a Lucide icon on the site's green.
 */
import fs from "node:fs"

const LOGOS = "https://unpkg.com/simple-icons@16.41.0"
const SHAPES = "https://unpkg.com/lucide-static@1.95.0/icons"

const icons = {
  "algorithms/backtracking": "undo-2",
  "algorithms/balanced-trees-and-hashing": "list-tree",
  "algorithms/divide-and-conquer": "split",
  "algorithms/dynamic-programming": "table-2",
  "algorithms/graph-algorithms": "waypoints",
  "algorithms/greedy-algorithms": "coins",
  "algorithms/hard-problems-np": "brain",
  "algorithms/network-flow": "droplets",
  "algorithms/shortest-paths": "route",
  "classic-ai/constraint-satisfaction": "grid-3x3",
  "classic-ai/game-trees": "swords",
  "classic-ai/logic-and-proofs-in-ai": "lightbulb",
  "classic-ai/reasoning-with-uncertainty": "cloud-sun-rain",
  "classic-ai/search-and-heuristics": "compass",
  "cs-concepts/software-design-principles": "blocks",
  "cs-theory/computability": "infinity",
  "cs-theory/finite-automata": "circle-dot",
  "cs-theory/proofs-and-induction": "circle-check-big",
  "design-ui/ux-research": "users",
  "digital-media/game-design": "gamepad-2",
  "digital-media/immersive-media": "glasses",
  "digital-media/media-theory": "tv",
  "digital-media/tech-ethics": "scale",
  "frameworks-libraries/angular": "si:angular",
  "machine-learning/classic-ml-models": "chart-scatter",
  "machine-learning/image-models-cnn": "image",
  "machine-learning/machine-learning-basics": "trending-up",
  "machine-learning/neural-networks": "brain-circuit",
  "machine-learning/pytorch": "si:pytorch",
  "machine-learning/reinforcement-learning": "gamepad-2",
  "machine-learning/sequence-and-generative-models": "wand-sparkles",
  "maths/calculus": "sigma",
  "maths/linear-algebra": "move-3d",
  "maths/probability": "dices",
  "references-knowledge/research-and-essays": "pen-line",
  "system-design/database-design": "table-properties",
  "system-design/transactions-and-indexes": "lock",
  "systems-programming/gpu-programming": "gpu",
  "systems-programming/how-a-cpu-works": "cpu",
  "systems-programming/openmp-and-mpi": "messages-square",
  "systems-programming/parallel-programming": "git-fork",
  "systems-programming/processes-and-pipes": "cable",
  "ai-systems/agent-skills": "graduation-cap",
  "ai-systems/ai-agents-for-beginners-openclaw": "bot",
  "ai-systems/ai-architecture-workflow": "network",
  "ai-systems/ai-factory-infrastructure": "factory",
  "ai-systems/copying-network-requests-for-ai": "clipboard-copy",
  "ai-systems/local-model-guide": "si:ollama",
  "ai-systems/langgraph": "si:langgraph",
  "ai-systems/mcp-fundamentals": "si:modelcontextprotocol",
  "ai-systems/mcp-security": "shield-alert",
  "ai-systems/fast-llm-decisions": "zap",
  "ai-systems/prompt-engineering-fundamentals": "message-square-text",
  "ai-systems/rag-fundamentals": "book-open-check",
  "cs-concepts/big-o-coding-interviews": "chart-spline",
  "cs-concepts/data-structures": "layers",
  "cs-concepts/design-patterns": "puzzle",
  "cs-concepts/recursion-fundamentals": "repeat",
  "cs-concepts/regex-cheatsheet": "regex",
  "cs-concepts/sorting-algorithms": "arrow-up-narrow-wide",
  "cs-concepts/two-pointers-sliding-window": "move-horizontal",
  "cs-concepts/uml-diagrams": "workflow",
  "design-ui/ui-libraries-and-animation": "si:shadcnui",
  "design-ui/ui-motion-and-inspiration": "sparkles",
  "frameworks-libraries/backend-frameworks-comparison": "server",
  "frameworks-libraries/django": "si:django",
  "frameworks-libraries/electronjs": "si:electron",
  "frameworks-libraries/firebase": "si:firebase",
  "frameworks-libraries/frontend-frameworks-comparison": "app-window",
  "frameworks-libraries/gsap": "si:gsap",
  "frameworks-libraries/nestjs": "si:nestjs",
  "frameworks-libraries/nextjs": "si:nextdotjs",
  "frameworks-libraries/react-native": "smartphone #0b7ea3",
  "frameworks-libraries/react": "si:react",
  "frameworks-libraries/redux": "si:redux",
  "frameworks-libraries/threejs": "si:threedotjs",
  "getting-started/docusaurus-react-mdx-reference": "si:mdx",
  "getting-started/docusaurus-syntax-reference": "si:docusaurus",
  "getting-started/markdown-cheatsheet": "si:markdown",
  "infrastructure-devops/aws": "cloud #ff9900",
  "infrastructure-devops/aws-solutions-architect": "drafting-compass #ff9900",
  "infrastructure-devops/data-engineering": "workflow #0b7ea3",
  "infrastructure-devops/jenkins": "si:jenkins",
  "infrastructure-devops/nginx": "si:nginx",
  "infrastructure-devops/your-own-server": "server",
  "programming-languages/c-pointers": "si:c",
  "programming-languages/go": "si:go",
  "programming-languages/pandas": "si:pandas",
  "programming-languages/java-quick-reference": "coffee #d9480f",
  "programming-languages/python-quick-reference": "si:python",
  "programming-languages/sql": "si:postgresql",
  "programming-languages/swift": "si:swift",
  "programming-languages/uv-python": "si:uv",
  "project-management/agile": "iteration-cw",
  "project-management/scrum": "kanban",
  "quality-testing-performance/accessibility-tools": "accessibility",
  "quality-testing-performance/seo-performance-basics": "gauge",
  "quality-testing-performance/software-testing": "test-tube-diagonal",
  "references-knowledge/asset-filenames": "file-image",
  "references-knowledge/halal-investing": "chart-candlestick",
  "references-knowledge/learning-platforms": "library",
  "references-knowledge/swe-roles-and-specializations": "users",
  "references-knowledge/web-monetization": "coins",
  "scripting-automation/browser-console-scripts": "si:googlechrome",
  "scripting-automation/frontend-snippets": "scissors",
  "scripting-automation/python-scripts": "file-code #3776ab",
  "scripting-automation/understanding-the-shebang": "hash",
  "security-privacy/android-private-dns": "si:android",
  "security-privacy/check-your-own-network": "si:wireshark",
  "security-privacy/learn-cybersecurity": "shield-check",
  "security-privacy/network-chuck-hacking-guide": "key-round",
  "security-privacy/ubol-custom-filters": "si:ublockorigin",
  "system-design/api-design-fundamentals": "plug",
  "system-design/graphql": "si:graphql",
  "system-design/booking-system-case-study": "calendar-check",
  "system-design/chat-app-case-study": "messages-square",
  "system-design/computer-and-network-fundamentals": "router",
  "system-design/how-networks-work": "network",
  "system-design/database-selection-guide": "database",
  "system-design/hld-lld-video-streaming-case-study": "si:youtube",
  "system-design/scaling-databases": "database-zap",
  "system-design/system-design-fundamentals": "blocks",
  "system-design/system-reliability-and-metrics": "activity",
  "terminal-shell/git-commands": "git-branch #f03c2e",
  "terminal-shell/linux-terminal-tools": "wrench",
  "terminal-shell/linux": "si:linux",
  "terminal-shell/macos-terminal": "si:apple",
  "terminal-shell/powershell": "square-terminal #2f6fd0",
  "terminal-shell/terminal-commands": "terminal",
  "terminal-shell/terminal-themes": "palette",
  "terminal-shell/vim": "si:vim",
  "terminal-shell/windows-cmd-commands": "app-window #0078d4",
  "tools-workflow/chainner-batch-upscaling": "image-upscale",
  "tools-workflow/chmod-and-file-mode-basics": "file-lock",
  "tools-workflow/commit-lint-guide": "si:commitlint",
  "tools-workflow/git-cheatsheet": "si:git",
  "tools-workflow/github-agents-tab": "si:githubcopilot",
  "tools-workflow/github-label-setup": "tags",
  "tools-workflow/home-directory-map": "folder-tree",
  "tools-workflow/pnpm-guide": "si:pnpm",
  "tools-workflow/publishing-npm-packages": "si:npm",
  "tools-workflow/tooling-config-cheatsheet": "si:eslint",
  "tools-workflow/vscode-setup": "code-xml #0078d4",
  "tools-workflow/windows-file-attributes": "file-cog",
  "tools-workflow/wsl-dev-setup": "si:ubuntu",
  "web-fundamentals/css-quick-reference": "si:css",
  "web-fundamentals/html-quick-reference": "si:html5",
  "web-fundamentals/javascript-quick-reference": "si:javascript",
  "web-fundamentals/sass-cheatsheet": "si:sass",
  "web-fundamentals/tailwind-cheatsheet": "si:tailwindcss",
  "web-fundamentals/typescript-quick-reference": "si:typescript",
}

// One per category, for the homepage. The name is the category's label in lower case with dashes.
const categories = {
  "web-fundamentals": "globe",
  "programming-languages": "braces",
  "frameworks-libraries": "boxes",
  "design-ui": "palette",
  "quality-testing-performance": "flask-conical",
  "computer-science-concepts": "binary",
  algorithms: "route",
  "system-design": "network",
  "systems-programming": "cpu",
  theory: "infinity",
  maths: "pi",
  "working-with-ai": "bot",
  "machine-learning": "brain-circuit",
  "classic-ai": "puzzle",
  "terminal-shell": "square-terminal",
  "tools-workflow": "wrench",
  "scripting-automation": "scroll-text",
  "infrastructure-devops": "container",
  "security-privacy": "shield-check",
  "getting-started": "footprints",
  "references-knowledge": "library",
  "digital-media": "clapperboard",
  "project-management": "kanban",
}
for (const [slug, name] of Object.entries(categories)) icons[`category:${slug}`] = name

// One per website, for the link buttons (SiteLinks). Kept in its own file so the homepage doesn't load it.
const sites = {
  "": "external-link",
  aceternity: "layers",
  "ai-agents": "bot",
  "ai-errors": "triangle-alert",
  algoexpert: "circle-play",
  "animate-css": "sparkles",
  animejs: "si:animedotjs",
  aos: "scroll-text",
  apple: "si:apple",
  chakra: "si:chakraui",
  chrome: "si:googlechrome",
  "claude-vs-chatgpt": "scale",
  "context-rot": "history",
  cost: "coins",
  coursera: "si:coursera",
  deeplearning: "brain-circuit #f65b66",
  "design-md": "palette",
  doppler: "key-round",
  drawio: "si:diagramsdotnet",
  excalidraw: "si:excalidraw",
  fffuel: "blend",
  freecodecamp: "si:freecodecamp",
  gif: "image-play",
  git: "si:git",
  claude: "si:claude",
  grind: "calendar-check",
  neetcode: "circle-play",
  skillspec: "file-text",
  skillssh: "search",
  "github-actions": "si:githubactions",
  glow: "sun",
  hackerrank: "si:hackerrank",
  "hidden-jobs": "search",
  hyperframes: "clapperboard",
  hyperui: "si:tailwindcss",
  jobright: "briefcase-business",
  ldrs: "loader-circle",
  leetcode: "si:leetcode",
  linear: "si:linear",
  linkedin: "graduation-cap #0a66c2",
  lottie: "si:lottiefiles",
  manim: "sigma",
  materialize: "si:materialdesign",
  "motion-primitives": "mouse-pointer-click",
  mui: "si:mui",
  nuxt: "si:nuxt",
  ollama: "si:ollama",
  rea: "scan-search",
  react: "si:react",
  rellax: "layers",
  remotion: "film #0b84f3",
  sailboat: "sailboat",
  scrimba: "si:scrimba",
  shadcn: "si:shadcnui",
  shadertoy: "wand",
  "start-dev": "code-xml",
  cs50: "landmark",
  "test-automation": "test-tube-diagonal",
  trendshift: "trending-up",
  udemy: "si:udemy",
  unreal: "si:unrealengine",
  vanta: "waves",
  vercel: "si:vercel",
  vuetify: "si:vuetify",
  w3schools: "si:w3schools",
  "wispr-flow": "mic",
  youtube: "si:youtube",
}

// The how-to guides, by the last part of their address
const guides = {
  alerts: "message-square-warning",
  codeblocks: "square-code",
  "create-a-blog-post": "rss",
  "create-a-document": "file-plus",
  "create-a-page": "panels-top-left",
  "deploy-your-site": "rocket",
  "manage-docs-versions": "history",
  "markdown-features": "pencil-line",
  mdx: "component",
  tabs: "folder-kanban",
  "translate-your-site": "languages",
  "what-is-where": "map",
}

async function get(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${response.status} ${url}`)
  return response.text()
}

const brands = JSON.parse(await get(`${LOGOS}/data/simple-icons.json`))
const slugOf = (brand) =>
  brand.slug ??
  brand.title.toLowerCase().replaceAll("+", "plus").replaceAll(".", "dot").replaceAll("&", "and").replace(/[^a-z0-9]/g, "")
const colours = new Map(brands.map((brand) => [slugOf(brand), `#${brand.hex.toLowerCase()}`]))

const problems = []
async function draw([id, wanted]) {
  const [name, colour] = wanted.split(" ")
  const logo = name.startsWith("si:")
  try {
    const svg = await get(logo ? `${LOGOS}/icons/${name.slice(3)}.svg` : `${SHAPES}/${name}.svg`)
    const inside = svg
      .replace(/^[\s\S]*?<svg[^>]*>/, "")
      .replace(/<\/svg>\s*$/, "")
      .replace(/<title>.*?<\/title>/, "")
      .replace(/\s+/g, " ")
      .trim()
    if (/<script|\son\w+=|href/i.test(inside)) throw new Error(`Unexpected content in ${name}`)
    return [id, { svg: inside, ...(logo && { logo }), ...((colour ?? logo) && { colour: colour ?? colours.get(name.slice(3)) }) }]
  } catch (error) {
    problems.push(`${id || "(default)"}: ${error.message}`)
    return null
  }
}
const files = {
  PageTiles: await Promise.all(Object.entries({ "": "mountain", ...icons }).map(draw)),
  SiteLinks: await Promise.all(Object.entries(sites).map(draw)),
  Cave: await Promise.all(Object.entries(guides).map(draw)),
}
if (problems.length) {
  console.error(problems.join("\n"))
  process.exit(1)
}
for (const [folder, made] of Object.entries(files)) {
  const file = new URL(`../src/components/${folder}/icons.json`, import.meta.url)
  fs.writeFileSync(file, `${JSON.stringify(Object.fromEntries(made), null, 1)}\n`)
  console.log(`${folder}: ${made.length} icons, ${Math.round(fs.statSync(file).size / 1024)} KB`)
}
