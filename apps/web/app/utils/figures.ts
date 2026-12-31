/**
 * Results of a case study that start with a figure ("186 documented API addresses") are shown as key figures;
 * the others stay in the list. Nothing to fill in twice: both come from the Results field of the admin.
 */
export interface Figure {
  value: string
  text: string
}

const NUMBER = String.raw`[−-]?\d[\d.,\u00a0\u202f]*(?: \d{3})*`
const UNIT = String.raw`(?:[ \u00a0\u202f]?(?:%|ms|s|Ko|Mo|Go|KB|MB|GB|M)(?![\p{L}\d]))?`
const STARTS_WITH_FIGURE = new RegExp(`^(${NUMBER}(?:${UNIT} → ${NUMBER})?${UNIT})[ \\u00a0]+(.+)$`, 'u')

export function splitResults(results: string[] | null | undefined): { figures: Figure[]; others: string[] } {
  const figures: Figure[] = []
  const others: string[] = []
  for (const r of results ?? []) {
    const m = r.trim().match(STARTS_WITH_FIGURE)
    if (m) figures.push({ value: m[1]!.trim(), text: m[2]! })
    else others.push(r)
  }
  // One figure alone looks like a mistake: it goes back to the list.
  return figures.length > 1 ? { figures, others } : { figures: [], others: [...(results ?? [])] }
}
