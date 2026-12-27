/** A line between two nodes, in pixels relative to the diagram. */
export interface Wire {
  a: string
  b: string
  d: string
  x1: number
  y1: number
  x2: number
  y2: number
}

/** Position in the layout, ignoring transforms: cards may be moving while we measure. */
function box(el: HTMLElement, root: HTMLElement) {
  let x = 0
  let y = 0
  for (let n: HTMLElement | null = el; n && n !== root; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft
    y += n.offsetTop
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}

/** Curves between the `[data-n]` nodes of a diagram. `down`: top to bottom instead of left to right. */
export function measureWires(root: HTMLElement, links: [string, string][], down = false): Wire[] {
  const nodes = new Map<string, HTMLElement>()
  root.querySelectorAll<HTMLElement>('[data-n]').forEach((el) => {
    if (el.offsetParent) nodes.set(el.dataset.n!, el)
  })
  const wires: Wire[] = []
  for (const [a, b] of links) {
    const from = nodes.get(a)
    const to = nodes.get(b)
    if (!from || !to) continue
    const A = box(from, root)
    const B = box(to, root)
    const [x1, y1, x2, y2] = down
      ? [A.x + A.w / 2, A.y + A.h, B.x + B.w / 2, B.y]
      : [A.x + A.w, A.y + A.h / 2, B.x, B.y + B.h / 2]
    const m = down ? (y1 + y2) / 2 : (x1 + x2) / 2
    const d = down ? `M${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}` : `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`
    wires.push({ a, b, d, x1, y1, x2, y2 })
  }
  return wires
}
