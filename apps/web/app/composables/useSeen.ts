/**
 * True once the element has entered the screen (once, never back to false). Drives CSS animations that
 * start on scroll. Without IntersectionObserver or with reduced motion, true right away.
 */
export function useSeen(el: Ref<HTMLElement | null>) {
  const seen = ref(false)
  let io: IntersectionObserver | null = null
  onMounted(() => {
    if (!el.value || prefersReducedMotion() || !('IntersectionObserver' in window)) {
      seen.value = true
      return
    }
    io = new IntersectionObserver(
      ([e]) => {
        // Also true when the visitor lands below it (anchor, back button).
        if (!e || (!e.isIntersecting && e.boundingClientRect.top >= 0)) return
        seen.value = true
        io?.disconnect()
      },
      { rootMargin: '0px 0px -14% 0px' },
    )
    io.observe(el.value)
  })
  onBeforeUnmount(() => io?.disconnect())
  return seen
}

/** Lines between the nodes of a diagram, measured again whenever its size changes. */
export function useWires(el: Ref<HTMLElement | null>, links: () => [string, string][]) {
  const wires = ref<Wire[]>([])
  let ro: ResizeObserver | null = null
  const measure = () => {
    if (el.value) wires.value = measureWires(el.value, links(), getComputedStyle(el.value).flexDirection === 'column')
  }
  onMounted(() => {
    if (!el.value) return
    ro = new ResizeObserver(measure)
    ro.observe(el.value)
    // Node widths change when Poppins replaces the fallback font.
    document.fonts?.ready.then(measure)
  })
  watch(links, () => nextTick(measure))
  onBeforeUnmount(() => ro?.disconnect())
  return wires
}
