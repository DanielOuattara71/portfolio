<script setup lang="ts">
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { duration } from '@portfolio/design-tokens/motion'

/** Global footer (design system: Footer; motion M-17). */
const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const site = useSite()
const year = new Date().getFullYear()
const display = useDisplayName()
const blocks = useTextBlocks()
const footTitle = computed(() => blocks.value.footer?.title ?? t('footer.title'))
const footAccent = computed(() => blocks.value.footer?.accent ?? t('footer.titleAccent'))
const footRole = computed(() => blocks.value.footer?.role ?? t('footer.role'))
const footModes = computed(() => blocks.value.footer?.modes ?? t('footer.modes'))
const onContact = computed(() => String(route.name ?? '').startsWith('contact'))

const root = ref<HTMLElement | null>(null)
const copied = ref(false)
let ctx: gsap.Context | null = null

async function copyEmail() {
  if (!site.email) return
  try {
    await navigator.clipboard.writeText(site.email)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    /* clipboard refused: the address stays visible and selectable */
  }
}

onMounted(() => {
  if (!root.value || prefersReducedMotion()) return
  const el = root.value
  ctx = gsap.context(() => {
    const split = SplitText.create(el.querySelector('h2'), { type: 'lines', mask: 'lines', aria: 'none' })
    openMasks(split.masks)
    const tl = gsap.timeline({
      defaults: { ease: EASE.out },
      scrollTrigger: { trigger: el, start: 'top 80%', once: true },
      onComplete: () => split.revert(),
    })
    tl.from(split.lines, { yPercent: LINE_START, duration: duration.slow, stagger: 0.06 })
    // Both are optional (no round button on Contact, no links until they are set in the admin).
    if (el.querySelector('.round')) tl.from('.round', { scale: 0.6, rotate: -20, opacity: 0, duration: duration.slow, clearProps: 'scale,rotate,opacity' }, 0.2)
    if (el.querySelector('.socials')) tl.from('.socials > *', { y: 12, opacity: 0, duration: duration.base, stagger: 0.05 }, 0.3)

    // The outlined name fills up as the page reaches its end.
    gsap.fromTo(
      '.fill',
      { clipPath: 'inset(0% 100% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.sign', start: 'top bottom', end: 'bottom bottom-=2%', scrub: true } },
    )
  }, el)
})

onBeforeUnmount(() => ctx?.revert())
// Recompute trigger positions when the page above changes height.
watch(() => route.fullPath, () => nextTick(() => ScrollTrigger.refresh()))
</script>

<template>
  <footer ref="root" class="foot">
    <div class="wrap">
      <div class="panel is-inverse">
        <div class="lead">
          <h2>{{ footTitle }} <span class="acc">{{ footAccent }}</span>.</h2>
          <NuxtLink v-if="!onContact" v-magnetic class="round" :to="localePath('contact')">
            <span>{{ t('cta.start') }}<span class="arrow" aria-hidden="true">↗</span></span>
          </NuxtLink>
        </div>

        <div v-if="site.links.length || site.email || site.cvUrl" class="socials">
          <a v-for="l in site.links" :key="l.href" :href="l.href" target="_blank" rel="noopener">{{ l.label }}<span class="sr-only"> ({{ t('a11y.newTab') }})</span></a>
          <button v-if="site.email" type="button" @click="copyEmail">
            <span aria-live="polite">{{ copied ? t('copy.done') : t('copy.email') }}</span>
          </button>
          <a v-if="site.cvUrl" :href="site.cvUrl">{{ t('cta.cv') }}</a>
        </div>

        <div class="sign">
          <UiWordmark class="outline" :words="display.words" />
          <div class="fill" :class="{ dots: display.words.length === 1 && display.text.length >= 4 && display.text.length <= 7 }">
            <UiWordmark :words="display.words" />
          </div>
        </div>

        <div class="legal">
          <span>© {{ year }} · {{ site.name ? `${site.name} · ` : '' }}{{ footRole }} · {{ footModes }}</span>
          <span class="links">
            <NuxtLink :to="localePath('mentions-legales')">{{ t('footer.legal') }}</NuxtLink>
            <NuxtLink :to="localePath('confidentialite')">{{ t('footer.privacy') }}</NuxtLink>
            <a href="#main">{{ t('footer.top') }} ↑</a>
          </span>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.foot {
  position: relative;
  z-index: 2;
  padding-block: var(--space-6) 40px;
}

.panel {
  display: grid;
  gap: 36px;
  padding: clamp(24px, 4vw, 56px);
  border-radius: var(--radius-2xl);
  background: var(--surface-inverse);
  color: var(--ink-inverse);
  overflow: hidden;
}

.lead {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
}

h2 {
  max-width: 15ch;
  font: 700 clamp(36px, 6vw, 92px)/1.08 var(--font-display);
  letter-spacing: -0.045em;
}

.round {
  flex: none;
  width: clamp(130px, 13vw, 190px);
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--marker);
  color: var(--on-marker);
  text-align: center;
  text-decoration: none;
  font-weight: 600;
  font-size: 18px;
}

.arrow {
  display: block;
  font-size: 24px;
}

.socials {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.socials a,
.socials button {
  padding: 14px 18px;
  border: 1px solid var(--line-inverse);
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--ink-inverse);
  text-decoration: none;
  font: 400 14px/1 var(--font-data);
  cursor: pointer;
}

.socials a:hover,
.socials button:hover {
  border-color: var(--marker);
}

.sign {
  position: relative;
}

.outline {
  color: transparent;
  -webkit-text-stroke: 1.5px var(--ink-inverse-muted);
}

.fill {
  position: absolute;
  inset: 0;
}

.legal {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  font: 400 14px/1.4 var(--font-data);
  color: var(--ink-inverse-muted);
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
}

/* Touch targets of at least 24px high (WCAG 2.5.8). */
.links a {
  display: inline-block;
  padding-block: 6px;
}
</style>
