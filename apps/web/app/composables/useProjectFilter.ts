import gsap from 'gsap'
import { Flip } from 'gsap/Flip'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { duration, easing } from '@portfolio/design-tokens/motion'
import { DOMAINS, type Domain } from '@portfolio/shared/constants'
import type { Project } from './useContent'

/** All that is laid out after the list, down to the footer: it moves when the list changes height. */
function contentBelow(list: HTMLElement) {
  const below: HTMLElement[] = []
  for (let node: HTMLElement | null = list; node && node !== document.body; node = node.parentElement) {
    for (let next = node.nextElementSibling; next; next = next.nextElementSibling) {
      if (next instanceof HTMLElement && next.offsetHeight && getComputedStyle(next).position !== 'fixed') below.push(next)
    }
  }
  return below
}

/**
 * Domain filter + text query over projects (interactions I-06, motion M-10).
 * Cards keep their DOM node (v-show), so Flip can slide the remaining ones to their new place.
 */
export function useProjectFilter(projects: Ref<Project[]>, container: Ref<HTMLElement | null>, selector = '.card') {
  const { t } = useI18n()
  const domain = ref<'all' | Domain>('all')
  // "Projects using this skill" links from Expertise open the list with ?q=Flutter.
  const asked = useRoute().query.q
  const query = ref(typeof asked === 'string' ? asked.slice(0, 60) : '')

  const matches = (p: Project) => {
    const q = query.value.trim().toLowerCase()
    const inDomain = domain.value === 'all' || p.domains.includes(domain.value)
    const hay = [p.name, p.kind, p.summary, ...p.stack, ...p.domains].join(' ').toLowerCase()
    return inDomain && (!q || hay.includes(q))
  }

  const visible = computed(() => new Set(projects.value.filter(matches).map((p) => p.id)))
  const count = computed(() => visible.value.size)

  const options = computed(() => [
    { value: 'all' as const, label: t('domains.all'), count: projects.value.length },
    // A field without any project would only lead to an empty list: it appears with its first project.
    ...DOMAINS.map((d) => ({ value: d, label: t(`domains.${d}`), count: projects.value.filter((p) => p.domains.includes(d)).length })).filter((o) => o.count > 0),
  ])

  /** Ends the animation in progress, if any, and removes all it has set. */
  let settle: (() => void) | null = null
  onBeforeUnmount(() => settle?.())

  // Capture positions before the DOM changes, animate after.
  watch(
    [domain, query],
    async () => {
      const list = container.value
      if (!import.meta.client || !list || prefersReducedMotion()) return
      const cards = list.querySelectorAll<HTMLElement>(selector)
      const below = contentBelow(list)
      const bottom = () => below.at(-1)?.getBoundingClientRect().top ?? 0
      const state = Flip.getState(cards)
      const from = bottom()
      settle?.()
      await nextTick()

      // Cards leave the flow while they move: without a height, the list would close and the page jump.
      list.style.height = `${list.offsetHeight}px`
      // The sections below have moved, and so have the points where they appear.
      ScrollTrigger.refresh()
      const shift = from - bottom()
      const slides = below.map((el) =>
        el.animate([{ translate: `0 ${shift}px` }, { translate: '0 0' }], { duration: (duration.slow ?? 0) * 1000, easing: easing.out }),
      )
      settle = () => {
        settle = null
        Flip.killFlipsOf(cards, true)
        slides.forEach((slide) => slide.cancel())
        gsap.set(cards, { clearProps: 'opacity,transform' })
        list.style.height = ''
      }
      Flip.from(state, {
        duration: duration.slow,
        ease: EASE.out,
        absolute: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: duration.base, stagger: 0.04 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.96, duration: duration.fast, ease: EASE.in }),
        onComplete: () => settle?.(),
      })
    },
    { flush: 'pre' },
  )

  return { domain, query, visible, count, options }
}
