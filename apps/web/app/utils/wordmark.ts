/** Width of each Poppins ExtraBold capital, in hundredths of an em. */
const WIDTHS: Record<string, number> = {
  A: 76, B: 67, C: 76, D: 74, E: 55, F: 56, G: 76, H: 74, I: 31, J: 58, K: 73, L: 49, M: 94,
  N: 77, O: 79, P: 64, Q: 79, R: 66, S: 62, T: 60, U: 71, V: 75, W: 108, X: 74, Y: 70, Z: 61,
}
/** Negative margin on each side of a letter (see Wordmark.vue). */
const TRIM = 7

/**
 * Font size, in % of the available width, that makes the longest word fill the line.
 * The name comes from the admin, so its length is not known in advance.
 */
export function wordmarkSize(words: string[]): number {
  const widths = words.map((w) =>
    [...w.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()].reduce((sum, l) => sum + (WIDTHS[l] ?? 66) - TRIM, 0),
  )
  // A very short name would be taller than the screen: stop at the size of a 4-letter word.
  return Math.round((9200 / Math.max(...widths, 270)) * 100) / 100
}
