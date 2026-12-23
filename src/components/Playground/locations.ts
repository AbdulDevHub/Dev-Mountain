/** The example rules on the NGINX page, in the order they appear there. */
export const rules = [
  { kind: "", path: "/", does: "Sends the website" },
  { kind: "", path: "/api/", does: "Passes it to your app" },
  { kind: "=", path: "/health", does: "Answers OK" },
  { kind: "^~", path: "/downloads/", does: "Sends a file" },
  { kind: "~*", path: "\\.(png|jpg)$", does: "Sends a picture, and lets browsers keep it" },
]

export function label({ kind, path }: { kind: string; path: string }): string {
  return `location ${kind ? `${kind} ` : ""}${path}`
}

/** Which rule NGINX uses for a path, and why. */
export function choose(path: string): { index: number; why: string } {
  const exact = rules.findIndex((rule) => rule.kind === "=" && rule.path === path)
  if (exact >= 0) return { index: exact, why: "It matches exactly, so NGINX stops looking." }

  let longest = -1
  rules.forEach((rule, i) => {
    const plain = rule.kind === "" || rule.kind === "^~"
    if (plain && path.startsWith(rule.path) && (longest < 0 || rule.path.length > rules[longest].path.length)) longest = i
  })
  if (longest >= 0 && rules[longest].kind === "^~") {
    return { index: longest, why: "It's the longest start that fits, and ^~ says not to check the patterns." }
  }

  const pattern = rules.findIndex((rule) => rule.kind === "~*" && new RegExp(rule.path, "i").test(path))
  if (pattern >= 0) return { index: pattern, why: "A pattern that fits beats an ordinary start." }
  return { index: longest, why: "No pattern fits, so the longest start wins." }
}
