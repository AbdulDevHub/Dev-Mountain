export const kinds = [
  { did: "Added something new", type: "feat", emoji: "✨" },
  { did: "Fixed a bug", type: "fix", emoji: "🐛" },
  { did: "Changed how it looks", type: "style", emoji: "💄" },
  { did: "Tidied code, same behaviour", type: "refactor", emoji: "♻️" },
  { did: "Made it faster", type: "perf", emoji: "⚡️" },
  { did: "Wrote docs", type: "docs", emoji: "📝" },
  { did: "Added or fixed tests", type: "test", emoji: "✅" },
  { did: "Changed settings or tools", type: "chore", emoji: "🔧" },
]

export function build(kind: number, scope: string, summary: string, emoji: boolean): string {
  const { type, emoji: icon } = kinds[kind]
  const area = scope.trim()
  return `${emoji ? `${icon} ` : ""}${type}${area ? `(${area})` : ""}: ${summary.trim()}`
}

const LIMIT = 72
const notAnOrder = /^(add|fix|remov|updat|chang|creat|improv|mov|renam|delet|us|mak|writ)(ed|d|ing)\b/i

/** The first thing to improve, or a thumbs up. */
export function advice(message: string, summary: string): string {
  const text = summary.trim()
  if (!text) return "Now say what changed, in a few words."
  if (notAnOrder.test(text)) return "Write it like an order: Add, not Added or Adding."
  if (text.endsWith(".")) return "Drop the full stop at the end."
  if (message.length > LIMIT) return `That's ${message.length} letters. Aim for ${LIMIT} or fewer.`
  return "Good: short, clear and easy to scan."
}
