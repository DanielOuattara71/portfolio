<script setup lang="ts">
/** /APPROACH: timeline des étapes réelles de travail (séquence ordonnée). */
withDefaults(defineProps<{ headingId?: string }>(), { headingId: 'approach' })
const { t } = useI18n()
const steps = useApproach()
const blocks = useTextBlocks()
const apTitle = computed(() => blocks.value.introApproach?.title ?? t('home.approach.title'))
const list = ref<HTMLElement | null>(null)
const seen = useSeen(list)
const apLead = computed(() => blocks.value.introApproach?.lead ?? null)
</script>

<template>
  <section class="sec" :aria-labelledby="headingId">
    <div class="wrap">
      <div class="panel panel--light">
        <UiSectionTitle :id="headingId" :title="apTitle">
          <template v-if="apLead"><template v-for="(seg, i) in apLead" :key="i"><span v-if="seg.accent" class="acc">{{ seg.text }}</span><template v-else>{{ seg.text }}</template></template></template>
          <template v-else>{{ t('home.approach.lead') }}</template>
        </UiSectionTitle>
        <ol ref="list" class="timeline" :class="{ seen }" :style="{ '--steps': steps.length }">
          <li v-for="(s, i) in steps" :key="s.title">
            <span class="dot" aria-hidden="true">{{ i + 1 }}</span>
            <strong>{{ s.title }}</strong>
            <p>{{ s.text }}</p>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.timeline {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--steps), minmax(0, 1fr));
  gap: 24px;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* The line draws itself once, from the first step to the last */
.timeline::before {
  content: '';
  position: absolute;
  top: 21px;
  left: 0;
  /* Ends under the last number, in the middle of its 44px circle */
  right: calc((100% - (var(--steps) - 1) * 24px) / var(--steps) - 22px);
  height: 3px;
  border-radius: var(--radius-full);
  background: var(--marker);
  transform-origin: left;
}

html[data-motion] .timeline::before {
  transform: scaleX(0);
}

html[data-motion] .timeline.seen::before {
  transform: none;
  transition: transform var(--duration-xslow) var(--ease-in-out);
}

.dot {
  position: relative;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-bottom: 18px;
  border-radius: 50%;
  background: var(--marker);
  color: var(--on-marker);
  box-shadow: 0 0 0 8px var(--surface-raised);
  font-weight: 700;
}

strong {
  display: block;
  margin-bottom: 6px;
  font: 700 clamp(20px, 1.9vw, 27px)/1.15 var(--font-display);
  letter-spacing: -0.03em;
}

p {
  font-size: 15px;
  color: var(--ink-muted);
}

@media (max-width: 899px) {
  .timeline {
    grid-template-columns: minmax(0, 1fr);
    gap: 26px;
  }

  .timeline::before {
    inset: 0 auto 0 21px;
    width: 3px;
    height: auto;
    transform-origin: top;
  }

  html[data-motion] .timeline::before {
    transform: scaleY(0);
  }

  .timeline li {
    position: relative;
    min-height: 44px;
    padding-left: 66px;
  }

  /* Hides the end of the line, below the last number */
  .timeline li:last-child {
    background: var(--surface-raised);
  }

  .dot {
    position: absolute;
    left: 0;
    top: 0;
    box-shadow: 0 0 0 6px var(--surface-raised);
  }
}
</style>
