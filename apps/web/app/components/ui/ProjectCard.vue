<script setup lang="ts">
import type { Project } from '~/composables/useContent'

/**
 * Project card (design system: ProjectCard; interactions I-04). Everything comes from the admin:
 * cover, badges, texts and links. Without a cover, the flow diagram of the project takes its place.
 * The title link covers the whole card; the external links stay above it.
 */
const props = withDefaults(
  defineProps<{ project: Project; headingLevel?: 'h2' | 'h3'; tone?: 'sand' | 'ink' | 'orange'; wide?: boolean }>(),
  { headingLevel: 'h3', tone: 'sand', wide: false },
)
const { t } = useI18n()
const lc = useLocaleCode()
const localePath = useLocalePath()

const drawn = computed(() => drawnFlow(props.project, lc.value))
const flow = computed(() => drawn.value ?? autoFlow(props.project, (d) => t(`domains.${d}`)))

const fields = computed(() => [
  { label: t('fields.stack'), value: props.project.stack.length ? props.project.stack.join(' · ') : null },
  { label: t('fields.role'), value: props.project.role },
  { label: t('fields.period'), value: props.project.period },
])
</script>

<template>
  <article class="card" :class="{ wide }">
    <div class="cover" :class="project.cover ? ['image', { tall: project.coverTall }] : `cover--${tone}`">
      <img
        v-if="project.cover"
        :src="project.cover"
        :srcset="project.coverSrcset ?? undefined"
        :sizes="wide ? '(max-width: 899px) 92vw, 54vw' : '(max-width: 899px) 92vw, 48vw'"
        :alt="project.coverAlt ?? project.name"
        loading="lazy"
        decoding="async"
      />
      <UiFlowDiagram v-else :flow="flow" :tone="tone" />
    </div>
    <div class="body">
      <div class="badges">
        <UiBadge variant="id">{{ project.id }}</UiBadge>
        <UiBadge>{{ project.kind }}</UiBadge>
        <UiBadge v-if="project.solo">{{ t('projects.solo') }}</UiBadge>
      </div>
      <component :is="headingLevel" class="name">
        <NuxtLink :to="localePath({ name: 'projets-slug', params: { slug: project.slug } })">{{ project.name }}</NuxtLink>
      </component>
      <p class="summary">{{ project.summary }}</p>
      <p v-if="project.cover && drawn" class="line">
        <span v-for="(col, i) in drawn.columns" :key="i" class="step">
          <template v-if="i"><i aria-hidden="true" /><span class="sr-only"> {{ t('flow.to') }} </span></template>{{ col.map((n) => n.name).join(' + ') }}
        </span>
      </p>
      <UiRecordFields class="fields" :items="fields" />
      <div v-if="project.links.length" class="links">
        <a v-for="l in project.links" :key="l.href" class="link" :href="l.href" target="_blank" rel="noopener noreferrer">
          {{ t(`link.${l.kind}`) }}<span aria-hidden="true">↗</span><span class="sr-only"> · {{ project.name }} ({{ t('a11y.newTab') }})</span>
        </a>
      </div>
    </div>
  </article>
</template>

<style scoped>
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: var(--space-2);
  border-radius: 24px;
  background: var(--surface-sunken);
}

.cover {
  position: relative;
  container: cover / inline-size;
  display: grid;
  place-items: center;
  overflow: hidden;
  height: clamp(240px, 21.5vw, 325px);
  border-radius: var(--radius-lg);
}

.cover--sand { background: var(--cover-sand); }
.cover--ink { background: var(--cover-ink); }
.cover--orange { background: var(--marker); }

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
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  transition: transform var(--duration-slow) var(--ease-out);
}

/* Phone capture: whole, like a phone on a table */
.tall {
  background: var(--cover-sand);
}

.tall img {
  width: auto;
  height: calc(100% - 32px);
  border-radius: var(--radius-md);
  object-fit: contain;
}

@media (hover: hover) {
  .card:hover .image img {
    transform: scale(1.03);
  }
}

.body {
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 10px;
  padding: 18px 14px 14px;
}

.badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.name {
  margin-top: 4px;
  font: 700 clamp(24px, 2.2vw, 32px)/1.08 var(--font-display);
  letter-spacing: -0.03em;
  overflow-wrap: anywhere;
}

.name a {
  text-decoration: none;
}

.name a::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 24px;
}

.name a:focus-visible {
  outline: none;
}

.name a:focus-visible::after {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}

.summary {
  max-width: 58ch;
  color: var(--ink-muted);
}

.line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 0;
  font: 500 14px/1.35 var(--font-body);
}

.step {
  display: inline-flex;
  align-items: center;
}

/* Small wire with its two ports */
.step i {
  position: relative;
  flex: none;
  width: 34px;
  height: 1.5px;
  margin-inline: 9px;
  background: var(--ink-muted);
}

.step i::before,
.step i::after {
  content: '';
  position: absolute;
  top: -2.5px;
  width: 6.5px;
  height: 6.5px;
  border-radius: 50%;
  background: var(--marker);
}

.step i::before { left: -3px; }
.step i::after { right: -3px; }

.fields {
  margin-top: auto;
  padding-top: 8px;
}

.links {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-self: flex-start;
  margin-top: 6px;
}

.link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 8px 18px;
  border: 1px solid var(--ink);
  border-radius: var(--radius-full);
  font: 600 14.5px/1.3 var(--font-body);
  text-decoration: none;
  transition: background var(--duration-fast), color var(--duration-fast);
}

.link:hover {
  background: var(--ink);
  color: var(--on-ink);
}

@media (min-width: 900px) {
  .wide {
    display: grid;
    grid-template-columns: 7fr 5fr;
    gap: 14px;
  }

  .wide .cover {
    height: 100%;
    min-height: clamp(240px, 21.5vw, 325px);
  }

  .wide .body {
    padding: 22px 18px;
  }

  /* The image fills the height of the text beside it instead of stretching the card. */
  .wide .image:not(.tall) img {
    position: absolute;
    inset: 0;
  }
}

@media (max-width: 899px) {
  .cover {
    height: auto;
    min-height: 220px;
  }

  .image {
    min-height: 0;
    aspect-ratio: 16 / 10;
  }

  .image img {
    position: absolute;
    inset: 0;
  }

  .tall img {
    inset: 16px 0;
    margin-inline: auto;
  }

  .body {
    padding: 16px 12px 12px;
  }
}
</style>
