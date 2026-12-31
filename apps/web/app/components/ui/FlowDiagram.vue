<script setup lang="ts">
import type { Flow } from '~/utils/flows'

/**
 * Flow diagram of a project: nodes, curved wires with their ports, and one orange signal that travels
 * through them when the diagram appears (again while its card is hovered). Wires are measured on the
 * page, so nodes stay plain text: readable without JavaScript, resizable, translated.
 */
const props = withDefaults(defineProps<{ flow: Flow; tone?: 'sand' | 'ink' | 'orange' }>(), { tone: 'sand' })
const { t } = useI18n()

const root = ref<HTMLElement | null>(null)
const seen = useSeen(root)
const wires = useWires(root, () => props.flow.links)

/** The signal goes column by column: rank of the column a wire starts from. */
const rank = (id: string) => Math.max(0, props.flow.columns.findIndex((c) => c.some((n) => n.id === id)))
const label = computed(() =>
  t('flow.label', { path: props.flow.columns.map((c) => c.map((n) => n.name).join(t('flow.and'))).join(t('flow.then')) }),
)
</script>

<template>
  <div ref="root" class="flow" :class="[`flow--${tone}`, `n${flow.columns.length}`, { auto: flow.auto, seen }]" role="img" :aria-label="label">
    <svg class="wires" aria-hidden="true">
      <g v-for="w in wires" :key="`${w.a}-${w.b}`" :style="{ '--r': rank(w.a) }">
        <path class="wire" :d="w.d" />
        <path class="signal" pathLength="1" :d="w.d" />
        <circle class="port" :cx="w.x1" :cy="w.y1" r="3.5" />
        <circle class="port" :cx="w.x2" :cy="w.y2" r="3.5" />
      </g>
    </svg>
    <div v-for="(col, i) in flow.columns" :key="i" class="col">
      <div v-for="n in col" :key="n.id" class="node" :class="{ main: flow.auto && n.id === 'project' }" :data-n="n.id">
        <UiTechIcon v-if="n.tile" :tile="n.tile" />
        <span class="txt"><b>{{ n.name }}</b><small v-if="n.sub">{{ n.sub }}</small></span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.flow {
  --wire: rgba(20, 19, 17, 0.38);
  --signal: var(--marker);
  --node: var(--cover-light);
  --node-line: rgba(20, 19, 17, 0.16);
  --node-ink: var(--cover-dark);
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: clamp(28px, 7cqw, 66px);
  width: 100%;
  padding: 20px;
  font-size: clamp(14px, 2.2cqw, 18px);
  line-height: 1.3;
}

.flow--ink {
  --wire: rgba(236, 235, 230, 0.36);
  --node: var(--cover-ink-node);
  --node-line: var(--cover-ink-line);
  --node-ink: var(--cover-ink-text);
}

.flow--orange {
  --wire: rgba(20, 19, 17, 0.6);
  --signal: var(--cover-light);
  --node: var(--cover-dark);
  --node-line: var(--cover-dark);
  --node-ink: var(--cover-ink-text);
}

/* Few nodes: larger ones, to fill a narrow cover */
.n2 {
  font-size: clamp(14px, 3.1cqw, 19px);
}

.n4 {
  gap: clamp(18px, 4cqw, 36px);
  font-size: clamp(14px, 2cqw, 17px);
}

.col {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 14px;
  min-width: 0;
}

.node {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
  min-height: 3.9em;
  padding: 0.65em 1.05em 0.65em 0.8em;
  border: 1px solid var(--node-line);
  border-radius: 15px;
  background: var(--node);
  color: var(--node-ink);
}

.txt {
  min-width: 0;
}

.txt:only-child {
  padding-left: 4px;
}

b,
small {
  display: block;
  white-space: nowrap;
}

b {
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
}

small {
  font-size: max(12.5px, 0.86em);
  opacity: 0.8;
}

/* Automatic diagram: more nodes, so smaller ones; the project stands out in the middle. */
.auto {
  font-size: clamp(14px, 2cqw, 16px);
}

.auto .col {
  gap: 9px;
}

.auto .node {
  min-height: 2.7em;
  padding: 0.35em 1em 0.35em 0.6em;
  border-radius: 12px;
}

.auto .node :deep(.ti) {
  --size: 1.8em;
}

.auto .main {
  min-height: 3.6em;
  padding-inline: 1.1em;
  border-color: var(--marker);
  background: var(--marker);
  color: var(--on-marker);
}

.flow--orange.auto .main {
  border-color: var(--cover-light);
  background: var(--cover-light);
}

.auto .main b {
  white-space: normal;
  text-align: center;
  text-wrap: balance;
  max-width: 11em;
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
}

.wire {
  stroke: var(--wire);
  stroke-width: 1.5;
}

.port {
  fill: var(--signal);
}

.signal {
  stroke: var(--signal);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 0.12 2;
  stroke-dashoffset: 0.13;
}

html[data-motion] .seen .signal {
  animation: signal 1.3s var(--ease-in-out) calc(300ms + var(--r) * 450ms) both;
}

@media (hover: hover) {
  html[data-motion] :is(.card, .next):hover .signal {
    animation: signal-loop 1.3s var(--ease-in-out) calc(var(--r) * 300ms) infinite both;
  }
}

@keyframes signal {
  to {
    stroke-dashoffset: -1.01;
  }
}

/* Same path under another name: hovering restarts it instead of continuing the first run. */
@keyframes signal-loop {
  to {
    stroke-dashoffset: -1.01;
  }
}

/* Large cover (case study): the diagram grows with its frame. */
@container cover (min-width: 1000px) {
  .flow {
    gap: 7cqw;
    font-size: clamp(20px, 1.75cqw, 26px);
  }

  .flow .col {
    gap: 18px;
  }

  .n4 {
    gap: 4cqw;
    font-size: clamp(18px, 1.55cqw, 23px);
  }

  .auto {
    font-size: clamp(16px, 1.5cqw, 21px);
  }

  .auto .col {
    gap: 12px;
  }
}

/* Four steps in a row just fit: less padding, so no name is cut. */
@container cover (min-width: 641px) and (max-width: 720px) {
  .n4 {
    gap: 16px;
    padding-inline: 12px;
    font-size: 14px;
  }

  .n4 .node {
    padding-inline: 8px 10px;
  }
}

/* Narrow cover: the flow goes from top to bottom. Two columns stay side by side. */
@container cover (max-width: 640px) {
  .n3,
  .n4 {
    flex-direction: column;
    gap: 22px;
    padding: 24px 12px;
    font-size: 14px;
  }

  .n4 {
    gap: 16px;
  }

  .n3 .col,
  .n4 .col {
    display: flex;
    justify-content: center;
    gap: 12px;
    max-width: 100%;
  }

  .n3 .node,
  .n4 .node {
    min-height: 0;
    padding: 8px 12px;
  }

  .n3 .node :deep(.ti) {
    --size: 28px;
  }

  /* Alone on its row: name and detail on one line. Several on a row: detail under the name. */
  .n4 .node:only-child {
    width: 250px;
    max-width: 100%;
  }

  .n4 .node:only-child .txt {
    display: flex;
    flex: 1;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
  }

  .n4 .node:only-child b {
    flex: none;
  }

  .auto.n3 .col {
    gap: 8px;
  }

  .auto.n3 .node {
    padding: 7px 11px;
  }

  .auto.n3 .node:not(.main) :deep(.ti) {
    display: none;
  }
}

@container cover (max-width: 420px) {
  .n2 {
    gap: 22px;
    padding: 24px 10px;
  }

  .n2 .node {
    min-height: 0;
    padding: 12px 10px;
    gap: 8px;
  }

  /* A long name goes to a second line instead of ending with "…" */
  .n2 b {
    white-space: normal;
    text-wrap: balance;
  }

  .n2 .node :deep(.ti) {
    --size: 28px;
  }

  .auto.n3 .node {
    padding-inline: 9px;
    font-size: 13px;
  }
}

/* Two nodes side by side on a phone: a little tighter, so they never touch the frame. */
@container cover (max-width: 360px) {
  .n3 .col {
    gap: 8px;
  }

  .n3 .node {
    gap: 8px;
    padding-inline: 9px;
  }
}

@container cover (max-width: 330px) {
  .n3:not(.auto) {
    font-size: 13px;
  }

  .n3:not(.auto) .node {
    gap: 6px;
    padding-inline: 8px;
  }

  .n3 .node :deep(.ti) {
    --size: 22px;
  }
}

@container cover (max-width: 300px) {
  /* Smallest phones: names first, logos only on the rows that have room. */
  .n3 .node:not(:only-child) :deep(.ti) {
    display: none;
  }

  .n2 {
    gap: 16px;
    font-size: 13px;
  }

  .n2 .node {
    gap: 6px;
    padding-inline: 8px;
  }

  .n2 .node :deep(.ti) {
    --size: 24px;
  }

  .n3 {
    padding-inline: 8px;
    font-size: 13px;
  }

  .n3 .col {
    gap: 6px;
  }

  .n3 .node {
    gap: 6px;
    padding: 7px 6px;
  }

  .n3 .node :deep(.ti) {
    --size: 22px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .signal {
    display: none;
  }
}
</style>
