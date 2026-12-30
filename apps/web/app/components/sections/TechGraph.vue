<script setup lang="ts">
import { DOMAINS } from '@portfolio/shared/constants'
import type { TechTile } from '~/composables/useContent'

/**
 * /TECHNOLOGIES: every technology used, linked to its projects, linked to their fields. Computed from
 * the published projects, so a project added in the admin joins the graph by itself.
 * Hover, keyboard focus or a tap follows the data both ways.
 */
const { t } = useI18n()
const localePath = useLocalePath()
const projects = useProjects()
const blocks = useTextBlocks()
const lead = computed(() => blocks.value.introExpertise?.skillsLead ?? null)

const techs = computed(() => {
  const map = new Map<string, TechTile & { names: string[] }>()
  for (const p of projects.value) for (const x of p.tech) {
    const known = map.get(x.key)
    if (known) known.names.push(p.name)
    else map.set(x.key, { ...x, names: [p.name] })
  }
  return [...map.values()]
})
const domains = computed(() =>
  DOMAINS.map((d) => ({ key: d, names: projects.value.filter((p) => p.domains.includes(d)).map((p) => p.name) })).filter((d) => d.names.length),
)
const links = computed<[string, string][]>(() => [
  ...techs.value.flatMap((x) => projects.value.filter((p) => p.tech.some((k) => k.key === x.key)).map((p): [string, string] => [x.key, p.id])),
  ...projects.value.flatMap((p) => p.domains.map((d): [string, string] => [p.id, `d-${d}`])),
])

const root = ref<HTMLElement | null>(null)
const seen = useSeen(root)
const wires = useWires(root, () => links.value)

/** Highlighted at rest: the data project, which is the direction of this portfolio. */
const start = computed(() => projects.value.find((p) => p.domains.includes('data'))?.id ?? null)
const pinned = ref<string | null>(null)
const hovered = ref<string | null>(null)
const focus = computed(() => hovered.value ?? pinned.value)

/** The node and everything upstream and downstream of it. */
const path = computed(() => {
  const id = focus.value ?? start.value
  const on = new Set<string>()
  if (!id) return on
  on.add(id)
  const walk = (from: string, dir: 0 | 1) => {
    for (const l of links.value) {
      const next = l[dir === 0 ? 1 : 0]
      if (l[dir] === from && !on.has(next)) {
        on.add(next)
        walk(next, dir)
      }
    }
  }
  walk(id, 0)
  walk(id, 1)
  return on
})

function pin(id: string) {
  pinned.value = pinned.value === id ? null : id
  // The choice wins over a pointer left resting on another node.
  hovered.value = null
}
const over = (id: string) => ({
  onPointerenter: (e: PointerEvent) => e.pointerType === 'mouse' && (hovered.value = id),
  onPointerleave: () => (hovered.value = null),
  onFocus: (e: FocusEvent) => (e.target as HTMLElement).matches(':focus-visible') && (hovered.value = id),
  onBlur: () => (hovered.value = null),
})
</script>

<template>
  <section v-if="techs.length" class="sec" aria-labelledby="home-tech">
    <div class="wrap">
      <div class="panel is-inverse">
        <UiSectionTitle id="home-tech" :title="t('home.tech.title')">
          <template v-if="lead"><template v-for="(seg, i) in lead" :key="i"><span v-if="seg.accent" class="acc">{{ seg.text }}</span><template v-else>{{ seg.text }}</template></template></template>
          <template v-else>{{ t('expertisePage.skillsLead') }}</template>
        </UiSectionTitle>

        <div ref="root" class="graph" :class="{ seen, active: !!focus }">
          <svg class="wires" aria-hidden="true">
            <g v-for="(w, i) in wires" :key="`${w.a}-${w.b}`" :style="{ '--r': i }" :class="{ on: path.has(w.a) && path.has(w.b) }">
              <path pathLength="1" :d="w.d" />
              <circle :cx="w.x1" :cy="w.y1" r="3.5" />
              <circle :cx="w.x2" :cy="w.y2" r="3.5" />
            </g>
          </svg>

          <div class="col">
            <p class="h">{{ t('home.tech.techs') }}</p>
            <button v-for="x in techs" :key="x.key" type="button" class="node" :class="{ on: path.has(x.key) }" :data-n="x.key" :aria-pressed="pinned === x.key" v-bind="over(x.key)" @click="pin(x.key)">
              <UiTechIcon :tile="x" />
              <span class="t">{{ x.name }}</span>
              <span class="n">{{ x.names.length }}<span class="sr-only"> {{ t('home.tech.count', x.names.length) }} : {{ x.names.join(', ') }}</span></span>
            </button>
          </div>
          <div class="col">
            <p class="h">{{ t('home.tech.projects') }}</p>
            <NuxtLink v-for="p in projects" :key="p.id" class="node project" :class="{ on: path.has(p.id) }" :data-n="p.id" :to="localePath({ name: 'projets-slug', params: { slug: p.slug } })" v-bind="over(p.id)">{{ p.name }}</NuxtLink>
          </div>
          <div class="col fields">
            <p class="h">{{ t('home.tech.domains') }}</p>
            <button v-for="d in domains" :key="d.key" type="button" class="node" :class="{ on: path.has(`d-${d.key}`) }" :data-n="`d-${d.key}`" :aria-pressed="pinned === `d-${d.key}`" v-bind="over(`d-${d.key}`)" @click="pin(`d-${d.key}`)">
              <span class="t">{{ t(`domains.${d.key}`) }}</span>
              <span class="n">{{ d.names.length }}<span class="sr-only"> {{ t('home.tech.count', d.names.length) }} : {{ d.names.join(', ') }}</span></span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.graph {
  position: relative;
  display: grid;
  grid-template-columns: minmax(200px, 250px) minmax(200px, 270px) minmax(150px, 190px);
  justify-content: space-between;
  margin-top: var(--space-2);
  padding-top: 34px;
}

.col {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  gap: 4px;
  min-width: 0;
}

.col:first-child {
  justify-content: flex-start;
}

.h {
  position: absolute;
  top: -30px;
  font-size: 14px;
  color: var(--ink-inverse-muted);
}

.node {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 40px;
  padding: 4px 14px 4px 6px;
  border: 1px solid transparent;
  border-radius: 12px;
  background: var(--surface-inverse);
  color: var(--ink-inverse);
  font: 500 16px/1.25 var(--font-body);
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: opacity var(--duration-fast), border-color var(--duration-fast);
}

.col + .col .node {
  min-height: 52px;
  padding: 8px 16px;
  border-color: var(--line-inverse);
}

.node.project {
  font-weight: 600;
  font-size: clamp(16px, 1.4vw, 20px);
  letter-spacing: -0.02em;
}

.t {
  min-width: 0;
  overflow-wrap: anywhere;
}

.n {
  margin-left: auto;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  color: var(--ink-inverse-muted);
}

.node :deep(.ti) {
  --size: 32px;
  font-size: 14px;
}

.wires {
  position: absolute;
  inset: 0;
  z-index: 2;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}

path {
  fill: none;
  stroke: color-mix(in srgb, var(--ink-inverse) 30%, var(--surface-inverse));
  stroke-width: 1.5;
  transition: stroke var(--duration-fast), opacity var(--duration-fast);
}

circle {
  fill: var(--ink-inverse-muted);
  transition: fill var(--duration-fast), opacity var(--duration-fast);
}

.on path {
  stroke: var(--marker);
  stroke-width: 2.2;
}

.on circle {
  fill: var(--marker);
}

.active .node:not(.on) {
  opacity: 0.45;
}

.active .node.on,
.active .col + .col .node.on {
  border-color: var(--marker);
}

.active g:not(.on) {
  opacity: 0.3;
}

/* Wires draw themselves once, one after the other */
html[data-motion] .graph path {
  stroke-dasharray: 1 1;
  stroke-dashoffset: 1;
}

html[data-motion] .graph.seen path {
  stroke-dashoffset: 0;
  transition: stroke-dashoffset var(--duration-xslow) var(--ease-in-out) calc(var(--r) * 18ms), stroke var(--duration-fast), opacity var(--duration-fast);
}

@media (max-width: 899px) {
  .graph {
    grid-template-columns: minmax(0, 170px) minmax(0, 118px);
  }

  .fields {
    display: none;
  }

  .node {
    gap: 9px;
    min-height: 44px;
    padding-right: 8px;
    font-size: 15px;
  }

  .col + .col .node {
    padding: 8px 10px;
  }

  .node.project {
    font-size: 15px;
  }
}

@media (max-width: 379px) {
  .graph {
    grid-template-columns: minmax(0, 150px) minmax(0, 104px);
  }

  .node,
  .node.project {
    gap: 7px;
    font-size: 14px;
  }
}

/* No room for the logos: whole names and visible wires come first */
@media (max-width: 349px) {
  .graph {
    grid-template-columns: minmax(0, 112px) minmax(0, 104px);
  }

  .node :deep(.ti) {
    display: none;
  }
}
</style>
