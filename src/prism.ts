import type { PrismTheme } from "prism-react-renderer"

/** Code colours that match the site: every pair is at least 4.5:1 on its background. */
const theme = (
  plain: { color: string; backgroundColor: string },
  [comment, keyword, string, number, name, tag, punctuation]: string[],
  [added, removed]: string[],
): PrismTheme => ({
  plain,
  styles: [
    { types: ["comment", "prolog", "doctype", "cdata"], style: { color: comment } },
    { types: ["punctuation", "operator"], style: { color: punctuation } },
    { types: ["keyword", "atrule", "important", "selector", "builtin"], style: { color: keyword } },
    { types: ["string", "char", "attr-value", "url", "regex"], style: { color: string } },
    { types: ["number", "boolean", "constant", "symbol", "variable"], style: { color: number } },
    { types: ["function", "class-name", "maybe-class-name"], style: { color: name } },
    { types: ["tag", "attr-name", "property"], style: { color: tag } },
    { types: ["inserted"], style: { color: added } },
    { types: ["deleted"], style: { color: removed } },
  ],
})

export const day = theme(
  { color: "#12302a", backgroundColor: "#e9f2f1" },
  ["#55706a", "#7a3b9a", "#0b6b45", "#a3440a", "#1b5fa8", "#8f3a3a", "#47625c"],
  ["#0b6b45", "#a8322a"],
)

export const night = theme(
  { color: "#e3eeeb", backgroundColor: "#0b2023" },
  ["#8fa8a4", "#d3a8f0", "#8fdcae", "#ffb27a", "#8cc6ff", "#ffb0a6", "#a9c0bc"],
  ["#8fdcae", "#ff9d92"],
)
