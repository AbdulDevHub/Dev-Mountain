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
