<script setup lang="ts">
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { duration } from '@portfolio/design-tokens/motion'

/**
 * Route-style section title (/PROJECTS) with a real count (design system: SectionTitle; motion M-04).
 */
withDefaults(
  defineProps<{
    title: string
    tag?: 'h1' | 'h2'
    count?: string
    id?: string
  }>(),
  { tag: 'h2' },
)

const root = ref<HTMLElement | null>(null)
let ctx: gsap.Context | null = null

onMounted(() => {
  if (!root.value || prefersReducedMotion() || seenAtLoad(root.value)) return
  const el = root.value
  ctx = gsap.context(() => {
    const trigger = { trigger: el, start: 'top 85%', once: true }
    const tl = gsap.timeline({ defaults: { ease: EASE.out }, scrollTrigger: trigger })
    tl.from('.title-inner', { yPercent: 155, duration: duration.slow })
    if (el.querySelector('.count')) tl.from('.count', { opacity: 0, duration: duration.base }, 0.3)
    const lead = el.querySelector('.lead')
    if (lead) {
      const split = SplitText.create(lead, { type: 'lines', mask: 'lines', aria: 'none' })
      tl.from(split.lines, { yPercent: 110, duration: duration.slow, stagger: 0.06, onComplete: () => split.revert() }, 0.15)
    }
  }, el)
})

onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <div ref="root" class="st">
    <component :is="tag" :id="id" class="title"><span class="title-mask"><span class="title-inner">{{ title }}</span></span></component>
    <span v-if="count" class="count">{{ count }}</span>
    <p v-if="$slots.default" class="lead"><slot /></p>
  </div>
</template>

<style scoped>
.st {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px 16px;
  margin-bottom: clamp(24px, 2.8vw, 36px);
}

.title {
  position: relative;
  /* Small phones: the longest title (/COMPÉTENCES) stays inside its panel. */
  font: 800 clamp(min(38px, 9.8vw), 5.4vw, 84px)/0.95 var(--font-display);
  letter-spacing: -0.04em;
  text-transform: uppercase;
}

.title-mask {
  display: inline-block;
  overflow: clip;
  overflow-clip-margin: 6px;
  margin-top: -0.18em;
  padding-top: 0.18em;
  vertical-align: bottom;
}

.title-inner {
  display: inline-block;
}

.count {
  font: 400 14px/1 var(--font-data);
  white-space: nowrap;
  color: var(--ink-muted);
}

.lead {
  position: relative;
  flex: 0 0 100%;
  padding-right: max(0px, 100% - 56ch);
  font-size: 18px;
  color: var(--ink-muted);
}

.is-inverse .count,
.is-inverse .lead {
  color: var(--ink-inverse-muted);
}
</style>
