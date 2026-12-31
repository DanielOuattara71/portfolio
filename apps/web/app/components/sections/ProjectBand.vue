<script setup lang="ts">
/**
 * Yellow "What's your project?" band (design system: ProjectTypeTile; motion M-19).
 * Selected tiles are passed to the contact page, which opens with the client profile pre-filled.
 */
const { t } = useI18n()
const localePath = useLocalePath()
const TYPES = ['web', 'mobile', 'api', 'ai', 'data', 'other'] as const
const picked = ref<string[]>([])
const blocks = useTextBlocks()
const band = computed(() => blocks.value.band)
const typeLabel = (k: string) => band.value?.types[(k as keyof typeof band.value.types)] ?? t(`home.band.types.${k}`)

function toggle(key: string) {
  picked.value = picked.value.includes(key) ? picked.value.filter((k) => k !== key) : [...picked.value, key]
}

const summary = computed(() =>
  picked.value.length
    ? t('home.band.selected', { n: picked.value.length, list: picked.value.map((k) => typeLabel(k)).join(', ') }, picked.value.length)
    : t('home.band.none'),
)

const bandTitleParts = computed(() => {
  const b = band.value
  if (!b) return null
  const i = b.title.indexOf(b.accent)
  if (i < 0) return [{ text: b.title, accent: false }]
  const parts: { text: string; accent: boolean }[] = []
  if (i > 0) parts.push({ text: b.title.slice(0, i), accent: false })
  parts.push({ text: b.accent, accent: true })
  const rest = b.title.slice(i + b.accent.length)
  if (rest) parts.push({ text: rest, accent: false })
  return parts
})

const target = computed(() =>
  localePath({ name: 'contact', query: picked.value.length ? { profile: 'client', types: picked.value.join(',') } : { profile: 'client' } }),
)
</script>

<template>
  <section class="sec" aria-labelledby="band-title">
    <div class="wrap">
      <div class="band is-on-marker">
        <div>
          <h2 id="band-title" v-reveal="'lines'">
            <template v-if="bandTitleParts">
              <template v-for="(part, i) in bandTitleParts" :key="i"><span v-if="part.accent" class="acc">{{ part.text }}</span><template v-else>{{ part.text }}</template></template>
            </template>
            <i18n-t v-else keypath="home.band.title" scope="global">
              <template #accent><span class="acc">{{ t('home.band.accent') }}</span></template>
            </i18n-t>
          </h2>
          <p class="text">{{ band?.text ?? t('home.band.text') }}</p>
          <NuxtLink class="hire" :to="localePath({ name: 'contact', query: { profile: 'recruiter' } })">{{ t('home.band.hiring') }} <span aria-hidden="true">→</span></NuxtLink>
        </div>
        <div v-reveal="'stagger'" class="tiles" role="group" :aria-label="t('home.band.label')">
          <button
            v-for="key in TYPES"
            :key="key"
            type="button"
            class="tile"
            :aria-pressed="picked.includes(key)"
            @click="toggle(key)"
          >
            <span class="k" aria-hidden="true" />
            <span class="l">{{ typeLabel(key) }}</span>
          </button>
        </div>
        <div class="go">
          <span aria-live="polite">{{ summary }}</span>
          <UiButton class="cta" :label="t('cta.continue')" :to="target" icon="→" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.band {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(28px, 4vw, 64px);
  row-gap: 18px;
  padding: clamp(24px, 4vw, 56px);
  border-radius: var(--radius-2xl);
  background: var(--marker);
  color: var(--on-marker);
}

h2 {
  font: 800 clamp(min(36px, 9.4vw), 5.2vw, 80px)/1 var(--font-display);
  letter-spacing: -0.045em;
}

h2 :deep(.acc) {
  font-weight: 400;
  text-decoration: underline;
  text-decoration-thickness: 3px;
  text-underline-offset: 0.08em;
}

.text {
  max-width: 42ch;
  margin-top: 18px;
}

.hire {
  display: inline-block;
  margin-top: 14px;
  padding-block: 6px;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 0.25em;
}

.tiles {
  display: grid;
  /* Three per row, two when the longest word (automatisation) would not fit */
  grid-template-columns: repeat(auto-fit, minmax(max(160px, (100% - 20px) / 3), 1fr));
  align-content: start;
  gap: 10px;
}

.tile {
  min-height: 138px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 16px;
  border: 0;
  border-radius: var(--radius-lg);
  background: rgba(255, 255, 255, 0.35);
  color: var(--on-marker);
  text-align: left;
  cursor: pointer;
  transition: background var(--duration-fast), transform var(--duration-base) var(--ease-out);
}

.tile:hover {
  background: rgba(255, 255, 255, 0.6);
  transform: translateY(-2px);
}

.tile[aria-pressed='true'] {
  background: var(--on-marker);
  color: var(--marker);
}

/* Checkbox dot: empty, then filled when the type is selected */
.k {
  width: 18px;
  height: 18px;
  border: 1.5px solid currentColor;
  border-radius: 50%;
}

.tile[aria-pressed='true'] .k {
  background: var(--marker);
  box-shadow: inset 0 0 0 3px var(--on-marker);
}

.l {
  max-width: 100%;
  font: 700 16px/1.2 var(--font-body);
}

/* Above the tiles while they rise into place */
.go {
  position: relative;
  z-index: 1;
  grid-column: 2;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  font: 400 14px/1.4 var(--font-data);
}

/* Ink button on the yellow band, identical in both themes */
.cta {
  --ink: var(--on-marker);
  --on-ink: var(--marker);
}

@media (max-width: 859px) {
  .band {
    grid-template-columns: 1fr;
  }

  .go {
    grid-column: 1;
  }

  .tile {
    min-height: 104px;
    padding: 14px;
  }
}

/* Phones: one choice per line, dot and name side by side, no word is ever split. */
@media (max-width: 479px) {
  .tiles {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }

  .tile {
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    gap: 12px;
    min-height: 52px;
    padding: 10px 16px;
  }

  .k {
    flex: none;
  }
}
</style>
