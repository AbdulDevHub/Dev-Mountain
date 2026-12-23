export const switches = [
  { name: "Archive", letter: "a", means: "it changed since the last backup" },
  { name: "Read-Only", letter: "r", means: "programs refuse to change it" },
  { name: "Hidden", letter: "h", means: "it's left out of normal lists" },
  { name: "System", letter: "s", means: "Windows treats it as its own" },
]

/** The Mode column PowerShell shows, such as "-a-h-". */
export function modeText(folder: boolean, on: boolean[]): string {
  return (folder ? "d" : "-") + switches.map(({ letter }, i) => (on[i] ? letter : "-")).join("")
}

/** One plain sentence saying what the letters mean. */
export function meaning(folder: boolean, on: boolean[]): string {
  const parts = switches
    .filter((_, i) => on[i])
    .map(({ name, means }) =>
      folder && name === "Read-Only" ? "read-only, but you can still add and delete files in it" : means
    )
  const thing = folder ? "A folder" : "A file"
  return parts.length ? `${thing}: ${parts.join(", ")}.` : `${thing} with nothing special about it.`
}
