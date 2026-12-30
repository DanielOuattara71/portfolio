<script setup lang="ts">
import type { Project } from '~/composables/useContent'

/** Search, domain filters and project cards (home and Projects page). Works with any number of projects. */
const props = defineProps<{ projects: Project[]; id: string; headingLevel?: 'h2' | 'h3' }>()
const { t } = useI18n()
const grid = ref<HTMLElement | null>(null)
const { domain, query, visible, count, options } = useProjectFilter(toRef(props, 'projects'), grid)

/** Rows of two (narrow, then wide). With an odd number, the last one takes the full width. */
const spans = computed(() => {
  const list = props.projects.filter((p) => visible.value.has(p.id))
  const odd = list.length % 2 === 1
  return new Map(list.map((p, i) => [p.id, odd && i === list.length - 1 ? 'full' : i % 2 ? 'large' : 'small']))
})
const TONES = ['sand', 'ink', 'sand', 'orange', 'ink'] as const
</script>

<template>
  <div>
    <div class="tools">
      <UiQueryBar :id="id" v-model="query" class="q" :placeholder="t('filters.placeholder')" />
      <UiFilterChips v-model="domain" :label="t('filters.label')" :options="options" />
    </div>
    <div ref="grid" v-reveal="'stagger'" class="grid">
      <UiProjectCard
        v-for="(p, i) in projects"
        v-show="visible.has(p.id)"
        :key="p.id"
        :project="p"
        :heading-level="headingLevel"
        :tone="TONES[i % TONES.length]"
        :wide="spans.get(p.id) === 'full'"
        :class="spans.get(p.id)"
      />
    </div>
    <p v-if="count === 0" class="empty">{{ t('projects.empty') }}</p>
    <p class="count" aria-live="polite">{{ t('projects.result', { n: count, total: projects.length }, count) }}</p>
  </div>
</template>

<style scoped>
.tools {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 22px;
}

.q {
  flex: 1 1 320px;
  min-width: 0;
}

.grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: var(--space-4);
}

.small { grid-column: span 5; }
.large { grid-column: span 7; }
.full { grid-column: span 12; }

.empty {
  padding: 28px;
  border: 1px dashed var(--line);
  border-radius: var(--radius-lg);
  text-align: center;
  color: var(--ink-muted);
}

.count {
  margin-top: 16px;
  font-size: 14px;
  color: var(--ink-muted);
}

@media (max-width: 899px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .small,
  .large,
  .full {
    grid-column: auto;
  }
}

/* Phones: the filters are as wide as the search field */
@media (max-width: 479px) {
  .tools :deep(.chips) {
    width: 100%;
  }

  .tools :deep(.chip) {
    flex: 1 0 auto;
  }
}
</style>
