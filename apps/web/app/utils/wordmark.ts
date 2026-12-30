/** Drawing of each Poppins ExtraBold capital, in hundredths of an em: [space before, ink, space after]. */
const INK: Record<string, [number, number, number]> = {
  A: [0, 75, 1], B: [5, 61, 1], C: [3, 70, 2], D: [5, 66, 3], E: [5, 47, 3], F: [5, 50, 1], G: [3, 70, 2],
  H: [5, 64, 6], I: [5, 22, 4], J: [2, 52, 5], K: [5, 67, 1], L: [5, 44, 1], M: [5, 85, 4], N: [5, 67, 5],
  O: [3, 74, 2], P: [5, 58, 1], Q: [3, 75, 1], R: [5, 60, 2], S: [3, 56, 3], T: [2, 58, 1], U: [5, 63, 4],
  V: [0, 75, 0], W: [2, 105, 1], X: [0, 74, 0], Y: [0, 70, 0], Z: [5, 53, 3],
}

/** Letters with open sides look further apart than straight ones: they come closer by this much on each side. */
const OPEN: Record<string, number> = { A: 3, T: 3, V: 3, W: 2, X: 2, Y: 3 }

const base = (letter: string) => letter.normalize('NFD').charAt(0).toUpperCase()
const ink = (letter: string) => INK[base(letter)] ?? [3, 60, 3]
const open = (letter: string | undefined) => (letter ? (OPEN[base(letter)] ?? 0) : 0)

/**
 * Margins that remove the empty space around a letter: the box follows the drawing, so the first and last
 * letters line up with the edges of the page.
 */
export function letterTrim(word: string[], i: number): string {
  const letter = word[i]!
  const [before, , after] = ink(letter)
  const left = before + (i > 0 ? open(letter) : 0)
  const right = after + (i < word.length - 1 ? open(letter) : 0)
  return `0 ${-right / 100}em 0 ${-left / 100}em`
}

/**
 * Font size, in % of the available width, that makes the longest word fill the line. The space left
 * (9 %) is shared between the letters. The name comes from the admin, so its length is not known.
 */
export function wordmarkSize(words: string[]): number {
  const widths = words.map((w) => {
    const letters = [...w]
    return letters.reduce((sum, l) => sum + ink(l)[1] - 2 * open(l), 0) + open(letters[0]) + open(letters.at(-1))
  })
  // A very short name would be taller than the screen: stop at the size of a 4-letter word.
  return Math.round((9100 / Math.max(...widths, 280)) * 100) / 100
}
