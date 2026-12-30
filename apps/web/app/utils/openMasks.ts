import gsap from 'gsap'

/**
 * Titles are set tight (line height near 1, negative letter spacing): a letter can stick out of its
 * line box, and the mask that hides the line before it rises cuts it. This gives the masks some room
 * without moving the text. Lines must start at LINE_START or lower to stay hidden.
 */
export const LINE_START = 130
export function openMasks(masks: Element[]) {
  // All the height is given back below: margins above and below would merge between two lines, and the
  // title would shrink when the split is reverted.
  gsap.set(masks, { padding: '0.1em 0.08em 0.2em', margin: '0 -0.08em -0.3em', position: 'relative', top: '-0.1em' })
}
