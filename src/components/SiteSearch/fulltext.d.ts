/** The search plugin's own worker. It only has an index in a production build; `yarn start` returns nothing. */
declare module "@theme/searchByWorker" {
  type Doc = { i: number; t: string; u: string; h?: string; s?: string }
  export type Found = { document: Doc; type: number; page?: Doc | false }
  export function fetchIndexesByWorker(baseUrl: string, context: string): Promise<void>
  export function searchByWorker(baseUrl: string, context: string, input: string, limit: number): Promise<Found[]>
}
