<script setup lang="ts">
/**
 * Presentation cards (interactions I-05, motion M-03): portrait when there is one, profile record,
 * availability, projects. Real content only, from the admin.
 * Click, drag, arrow keys or buttons cycle the cards.
 */
const { t } = useI18n()
const site = useSite()
const content = useHomeContent()
const projects = useProjects()
const display = useDisplayName()

type CardKey = 'portrait' | 'record' | 'availability' | 'projects'
const cards = computed<CardKey[]>(() => [...(site.photo ? (['portrait'] as const) : []), 'record', 'availability', 'projects'])
const record = computed(() => content.value.profile.filter((f) => f.value))
/** "Disponible · télétravail" → big word, then the detail. */
const availability = computed(() => {
  const [main, ...rest] = site.availability.split(' · ')
  return { main, detail: rest.join(' · ') }
})
/** Name on two lines, as in the logo: ON / DYX. */
const mark = computed(() => (display.value.words.length > 1 ? display.value.words : [display.value.text.slice(0, 2), display.value.text.slice(2)]))
const MAX_PROJECTS = 5

const front = ref(0)
const leaving = ref<number | null>(null)
const label = computed(() => t(`hero.cards.${cards.value[front.value]}`))
const pos = (i: number) => (i - front.value + cards.value.length) % cards.value.length

function next() {
  if (leaving.value !== null) return
  if (prefersReducedMotion()) {
    front.value = (front.value + 1) % cards.value.length
    return
  }
  leaving.value = front.value
  setTimeout(() => {
    front.value = (front.value + 1) % cards.value.length
    leaving.value = null
  }, 380)
}

function prev() {
  if (leaving.value !== null) return
  front.value = (front.value + cards.value.length - 1) % cards.value.length
}

// Drag / swipe (motion M-03): the front card follows the pointer with proportional rotation.
// Only clearly horizontal gestures count; vertical page scroll is never blocked (touch-action).
const cardsEl = ref<HTMLElement | null>(null)
let startX: number | null = null
let dragging = false

function frontCard(): HTMLElement | null {
  return cardsEl.value?.querySelector('[data-pos="0"]') ?? null
}

function onDown(e: PointerEvent) {
  startX = e.clientX
  dragging = true
  // Keep receiving the gesture when the pointer leaves the card.
  cardsEl.value?.setPointerCapture(e.pointerId)
  const el = frontCard()
  if (el && !prefersReducedMotion()) el.style.transition = 'none'
}

function onMove(e: PointerEvent) {
  if (!dragging || startX === null || prefersReducedMotion()) return
  const el = frontCard()
  if (!el) return
  const dx = e.clientX - startX
  // Follow the pointer, rotate proportionally (capped), skip vertical noise.
  const x = Math.max(-160, Math.min(160, dx))
  el.style.transform = `translateX(${x}px) rotate(${x * 0.08}deg)`
}

function onUp(e: PointerEvent) {
  if (startX === null) return
  const dx = e.clientX - startX
  const el = frontCard()
  if (el) el.style.transition = ''
  startX = null
  dragging = false
  if (e.type === 'pointercancel') {
    // The browser took the gesture over (vertical scroll): put the card back.
    if (el) el.style.transform = ''
  } else if (Math.abs(dx) < 5) {
    if (el) el.style.transform = ''
    next()
  } else if (Math.abs(dx) > 40) {
    // Fling: the card leaves in the drag direction, then the stack re-ranks (existing flow).
    if (el) el.style.transform = ''
    if (dx < 0) next()
    else prev()
  } else if (el && !prefersReducedMotion()) {
    // Snap back to place.
    el.style.transition = 'transform var(--duration-base) var(--ease-out)'
    el.style.transform = ''
    requestAnimationFrame(() => {
      el.style.transition = ''
    })
  }
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight' || e.key === 'Enter') {
    e.preventDefault()
    next()
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    prev()
  }
}
</script>

<template>
  <div class="stack">
    <div
      ref="cardsEl"
      class="cards"
      tabindex="0"
      role="group"
      :aria-roledescription="t('hero.carousel')"
      :aria-label="t('hero.stackLabel')"
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onUp"
      @keydown="onKey"
    >
      <div v-for="(card, i) in cards" :key="card" class="pc" :class="[card, { leaving: leaving === i, 'is-inverse': card === 'record' }]" :data-pos="pos(i)" :aria-hidden="front !== i">
        <img v-if="card === 'portrait' && site.photo" :src="site.photo.src" :srcset="site.photo.srcset" sizes="(max-width: 899px) 80vw, 330px" :alt="site.photo.alt ?? t('profilePage.portraitAlt')" draggable="false" loading="lazy" decoding="async">
        <template v-else-if="card === 'record'">
          <span class="big" aria-hidden="true">{{ mark[0] }}<br>{{ mark[1] }}</span>
          <dl>
            <div v-for="f in record" :key="f.label"><dt>{{ f.label }}</dt><dd>{{ f.value }}</dd></div>
          </dl>
        </template>
        <template v-else-if="card === 'availability'">
          <span v-if="site.available" class="dot" aria-hidden="true" />
          <p>{{ availability.main }}</p>
          <small v-if="availability.detail">{{ availability.detail }}</small>
        </template>
        <template v-else>
          <small>{{ t('hero.cards.count', { n: projects.length }, projects.length) }}</small>
          <ul>
            <li v-for="p in projects.slice(0, MAX_PROJECTS)" :key="p.id">{{ p.name }}</li>
          </ul>
        </template>
      </div>
    </div>

    <div class="ctl">
      <button class="iconbtn" type="button" :aria-label="t('hero.prev')" @click="prev">←</button>
      <span class="lbl" aria-live="polite">{{ label }} · {{ front + 1 }}/{{ cards.length }}</span>
      <button class="iconbtn" type="button" :aria-label="t('hero.next')" @click="next">→</button>
    </div>
  </div>
</template>

<style scoped>
.stack {
  position: relative;
  max-width: 330px;
}

.cards {
  position: relative;
  aspect-ratio: 4 / 4.7;
  cursor: grab;
  touch-action: pan-y;
  border-radius: var(--radius-xl);
}

/* Narrow phones: the record keeps its last line. Width set, or the ratio would widen the card with it. */
.stack > .cards {
  width: 100%;
  min-height: 330px;
}

.pc {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
  padding: 24px;
  border-radius: var(--radius-xl);
  background: var(--surface-raised);
  box-shadow: inset 0 0 0 1px var(--line), var(--shadow-lift);
  transform-origin: 50% 100%;
  transition: transform var(--duration-slow) var(--ease-out), opacity var(--duration-base);
  user-select: none;
}

.pc[data-pos='0'] { z-index: 3; }
.pc[data-pos='1'] { z-index: 2; transform: translate(16px, -10px) rotate(3deg) scale(0.97); }
.pc[data-pos='2'] { z-index: 1; transform: translate(32px, -18px) rotate(6deg) scale(0.94); }
.pc[data-pos='3'] { transform: translate(32px, -18px) rotate(6deg) scale(0.94); opacity: 0; }

@media (hover: hover) {
  .cards:hover .pc[data-pos='1'] { transform: translate(22px, -12px) rotate(4deg) scale(0.97); }
  .cards:hover .pc[data-pos='2'] { transform: translate(42px, -22px) rotate(8deg) scale(0.94); }
}

.pc.leaving {
  transform: translate(-120%, 10px) rotate(-14deg) !important;
  opacity: 0;
  transition: transform 380ms var(--ease-in), opacity 380ms var(--ease-in);
}

.portrait img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.record {
  background: var(--surface-inverse);
  box-shadow: inset 0 0 0 1px var(--line-inverse), var(--shadow-lift);
}

.big {
  font: 800 clamp(44px, 4.6vw, 66px)/0.88 var(--font-display);
  letter-spacing: -0.04em;
  text-transform: uppercase;
  color: var(--marker);
}

dl {
  display: grid;
  gap: 7px;
  margin: 0;
  font-size: 14px;
  line-height: 1.4;
}

dl div {
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr);
  gap: 10px;
}

dt {
  color: var(--ink-inverse-muted);
}

dd {
  margin: 0;
}

.availability {
  justify-content: flex-start;
  background: var(--marker);
  color: var(--on-marker);
}

/* Halftone corner, same texture as the name */
.availability::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, currentColor 1.5px, transparent 1.8px) 0 0 / 9px 9px;
  -webkit-mask: linear-gradient(225deg, #000 5%, transparent 50%);
  mask: linear-gradient(225deg, #000 5%, transparent 50%);
}

.dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: currentColor;
}

.availability p {
  margin-top: auto;
  font: 800 clamp(28px, 3vw, 44px)/1 var(--font-display);
  letter-spacing: -0.04em;
}

.availability small {
  margin-top: 8px;
  font-size: 17px;
}

.projects small {
  font-size: 14px;
  color: var(--ink-muted);
}

.projects ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.projects li {
  overflow: hidden;
  padding-block: 9px;
  border-top: 1px solid var(--line);
  font: 600 clamp(16px, 1.3vw, 19px)/1.5 var(--font-display);
  letter-spacing: -0.02em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ctl {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 16px;
}

.iconbtn {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: var(--surface-raised);
  cursor: pointer;
}

.iconbtn:hover {
  border-color: var(--ink);
}

.lbl {
  padding: 8px 14px;
  border-radius: var(--radius-full);
  background: var(--ink);
  color: var(--on-ink);
  font-size: 13px;
  line-height: 1.2;
}
</style>
