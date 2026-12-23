export type Join = "INNER" | "LEFT" | "RIGHT" | "FULL OUTER"
type Cell = string | number | null
export type JoinRow = { name: Cell; item: Cell }

export const users = [
  { id: 1, name: "Ada" },
  { id: 2, name: "Ben" },
  { id: 3, name: "Cy" },
]

export const orders: { user_id: number | null; item: string }[] = [
  { user_id: 1, item: "Book" },
  { user_id: 1, item: "Lamp" },
  { user_id: 2, item: "Pen" },
  { user_id: null, item: "Mug" },
]

export const joinNotes: Record<Join, string> = {
  INNER: "Only matches. Cy has no order and the Mug has no user, so both are left out.",
  LEFT: "Every user, even Cy, who has no order. The gap is filled with NULL.",
  RIGHT: "Every order, even the Mug, which has no user. The gap is filled with NULL.",
  "FULL OUTER": "Everyone and everything. Gaps on either side are filled with NULL.",
}

export function joinRows(join: Join): JoinRow[] {
  const matches = users.flatMap((user) => {
    const own = orders.filter((order) => order.user_id === user.id)
    if (own.length > 0) return own.map((order) => ({ name: user.name, item: order.item }))
    return join === "LEFT" || join === "FULL OUTER" ? [{ name: user.name, item: null }] : []
  })
  const lonely = orders.filter((order) => !users.some((user) => user.id === order.user_id))
  return join === "RIGHT" || join === "FULL OUTER"
    ? [...matches, ...lonely.map((order) => ({ name: null, item: order.item }))]
    : matches
}
