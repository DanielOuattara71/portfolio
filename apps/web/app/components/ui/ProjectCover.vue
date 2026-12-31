<script setup lang="ts">
import type { Project } from '~/composables/useContent'

/**
 * Cover of a project: its image from the admin or, without one, its flow diagram. Never an empty frame.
 * Used by the cards, the case study and "next project". The parent sets the size; where the height is free,
 * `--cover-ratio` gives it the shape of the image, so its sides are never cut.
 */
const props = withDefaults(
  defineProps<{ project: Project; tone?: 'sand' | 'ink' | 'orange'; sizes?: string; eager?: boolean }>(),
  { tone: 'sand', sizes: '(max-width: 899px) 92vw, 48vw', eager: false },
)
const { t } = useI18n()
const lc = useLocaleCode()
const flow = computed(() => drawnFlow(props.project, lc.value) ?? autoFlow(props.project, (d) => t(`domains.${d}`)))
</script>

<template>
  <div class="frame" :class="project.cover ? ['image', { tall: project.coverTall }] : tone" :style="project.coverRatio ? { '--cover-ratio': project.coverRatio } : undefined">
    <img
      v-if="project.cover"
      :src="project.cover"
      :srcset="project.coverSrcset ?? undefined"
      :sizes="sizes"
      :alt="project.coverAlt ?? project.name"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : undefined"
      decoding="async"
    />
    <UiFlowDiagram v-else :flow="flow" :tone="tone" />
  </div>
</template>

<style scoped>
.frame {
  position: relative;
  container: cover / inline-size;
  display: grid;
  /* Never wider than the frame, even with long names in the diagram */
  grid-template-columns: minmax(0, 1fr);
  place-items: center;
  overflow: hidden;
  border-radius: var(--radius-lg);
}

.sand { background: var(--cover-sand); }
.ink { background: var(--cover-ink); }
.orange { background: var(--marker); }

.image {
  background: var(--placeholder);
}

.image::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 0 0 1px rgba(20, 19, 17, 0.12);
  pointer-events: none;
}

.image img {
  /* Out of the flow: the image fills the frame and never stretches it. */
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  transform: scale(var(--cover-zoom, 1));
  transition: transform var(--duration-slow) var(--ease-out);
}

/* Phone capture: whole, like a phone on a table */
.tall {
  background: var(--cover-sand);
}

.tall img {
  inset: 16px 0;
  width: auto;
  margin-inline: auto;
  height: calc(100% - 32px);
  border-radius: var(--radius-md);
  object-fit: contain;
}
</style>
