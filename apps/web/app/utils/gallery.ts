/**
 * Width of each gallery image, in columns out of 12. Every row is full whatever the mix of screen and
 * phone captures added in the admin: a phone sits beside a screen (8 + 4), two or three phones together.
 */
export function gallerySpans(tall: boolean[]): number[] {
  const spans: number[] = []
  // The first screen capture opens the gallery at full width (unless there are only two images).
  if (tall.length !== 2 && tall[0] === false) spans.push(12)
  while (spans.length < tall.length) {
    const i = spans.length
    const [a, b, c] = [tall[i], tall[i + 1], tall[i + 2]]
    if (b === undefined) spans.push(12)
    else if (a !== b) spans.push(...(a ? [4, 8] : [8, 4]))
    else if (a) spans.push(...(c ? [4, 4, 4] : [6, 6]))
    else if (c) spans.push(12) // the next screen goes with the phone
    else spans.push(6, 6)
  }
  return spans
}
