import gsap from 'gsap'
import { duration } from '@portfolio/design-tokens/motion'
import type { PublishedContent } from '@portfolio/shared/content'
import type { TransitionProps } from 'vue'

/**
 * Page transitions (motion M-07). The full-screen curtain is kept for one journey only: opening a case
 * study (from a card or from "next project"). It names the project and lasts 0.9 s. Every other page
 * change is a very short fade; the back button and language switches never show the curtain.
 */
export function usePageTransition(): TransitionProps {
  const kind = useNavKind()
  const router = useRouter()
  const published = useState<PublishedContent | null>('published-content')
  let curtainShown = false

  /** Name of the project being opened, or null when the destination is not a case study. */
  function openedProject(): string | null {
    const to = router.currentRoute.value
    if (!String(to.name ?? '').startsWith('projets-slug')) return null
    const lc = String(to.name).endsWith('___fr') ? 'fr' : 'en'
    const slug = String(to.params.slug)
    return published.value?.projects.find((p) => p.doc.slug[lc] === slug)?.doc.name[lc] ?? null
  }

  return {
    css: false,
    mode: 'out-in',
    onLeave(el, done) {
      const curtain = document.getElementById('curtain')
      const label = document.getElementById('curtain-name')
      if (kind.value === 'lang') return done()
      // The route has already changed when the old page leaves: look at the destination.
      const name = kind.value === 'auto' && !prefersReducedMotion() ? openedProject() : null
      if (!name || !curtain) {
        gsap.to(el, { opacity: 0, duration: duration.micro, onComplete: done })
        return
      }
      if (label) label.textContent = name
      curtainShown = true
      gsap.fromTo(
        curtain,
        { clipPath: 'inset(100% 0% 0% 0%)', visibility: 'visible' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: duration.base, ease: EASE.inOut, onComplete: done },
      )
    },
    onEnter(el, done) {
      const curtain = document.getElementById('curtain')
      if (curtainShown && curtain) {
        curtainShown = false
        gsap.to(curtain, {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: duration.base,
          ease: EASE.inOut,
          onComplete: () => {
            gsap.set(curtain, { clipPath: 'inset(100% 0% 0% 0%)', visibility: 'hidden' })
            done()
          },
        })
        return
      }
      if (kind.value === 'lang') return done()
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: duration.micro, clearProps: 'opacity', onComplete: done })
    },
  }
}
