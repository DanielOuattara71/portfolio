<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()

/** One entry = one page (docs/06-architecture.md, D4). `section` matches the start of the route name. */
const navItems = computed(() => [
  { key: 'home', section: 'index', to: localePath('index') },
  { key: 'projects', section: 'projets', to: localePath('projets') },
  { key: 'profile', section: 'profil', to: localePath('profil') },
  { key: 'expertise', section: 'expertise', to: localePath('expertise') },
  { key: 'contact', section: 'contact', to: localePath('contact') },
])

/** Route names look like "projets-slug___fr": the section is the part before the first "-" or "___". */
const section = computed(() => String(route.name ?? '').split('___')[0]?.split('-')[0] ?? '')
let resizeObserver: ResizeObserver | null = null
const pillNav = ref<HTMLElement | null>(null)
const itemRefs = new Map<string, HTMLElement>()
const indicator = reactive({ x: 0, y: 0, w: 0, h: 0, show: false, ready: false })

function setItemRef(key: string, el: unknown) {
  const node = (el as { $el?: HTMLElement } | null)?.$el ?? (el as HTMLElement | null)
  if (node instanceof HTMLElement) itemRefs.set(key, node)
  else itemRefs.delete(key)
}

const indicatorStyle = computed(() => ({
  transform: `translate(${indicator.x}px, ${indicator.y}px)`,
  width: `${indicator.w}px`,
  height: `${indicator.h}px`,
  opacity: indicator.show ? '1' : '0',
  transition: indicator.ready && !prefersReducedMotion()
    ? 'transform var(--duration-base) var(--ease-out), width var(--duration-base) var(--ease-out), height var(--duration-base) var(--ease-out), opacity var(--duration-fast)'
    : 'none',
}))

async function updateIndicator(animate = true) {
  if (!import.meta.client) return
  await nextTick()
  const container = pillNav.value
  if (!container) return
  const activeKey = navItems.value.find((i) => isActive(i))?.key
  const el = activeKey ? itemRefs.get(activeKey) : null
  if (!el) {
    indicator.show = false
    return
  }
  const cr = container.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  const prevReady = indicator.ready
  if (!animate) indicator.ready = false
  // Positions start inside the border of the menu.
  indicator.x = r.left - cr.left - container.clientLeft
  indicator.y = r.top - cr.top - container.clientTop
  indicator.w = r.width
  indicator.h = r.height
  indicator.show = true
  await nextTick()
  indicator.ready = prevReady || animate
}

type NavItem = { section: string; to: string }
const isActive = (item: NavItem) => section.value === item.section
/** "page" on the page itself, "true" on a page below it (a case study under Projects). */
const current = (item: NavItem) => (route.path === item.to ? 'page' : isActive(item) ? 'true' : undefined)

const menuOpen = ref(false)
const menuButton = ref<HTMLButtonElement | null>(null)
const menu = ref<HTMLElement | null>(null)

async function toggleMenu() {
  menuOpen.value = !menuOpen.value
  if (menuOpen.value) {
    await nextTick()
    menu.value?.querySelector('a')?.focus()
  }
}

function closeMenu(returnFocus = false) {
  menuOpen.value = false
  if (returnFocus) menuButton.value?.focus()
}

watch(
  () => route.fullPath,
  () => {
    closeMenu()
    updateIndicator()
  },
)

/** Already on the page: the link goes back to the top instead of doing nothing. */
function onNavClick(item: NavItem) {
  closeMenu()
  if (route.path === item.to) window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'instant' : 'smooth' })
}

// Hide on scroll down, show on scroll up (motion M-06). Never hidden while focused or with the menu open.
const header = ref<HTMLElement | null>(null)
const hidden = ref(false)
const scrolled = ref(false)
let lastY = 0
function onScroll() {
  const y = window.scrollY
  const focusInside = header.value?.contains(document.activeElement) ?? false
  if (!prefersReducedMotion() && y > lastY && y > 140 && !menuOpen.value && !focusInside) hidden.value = true
  else if (y < lastY || y <= 140) hidden.value = false
  scrolled.value = y > 20
  lastY = y
}
function onResize() {
  updateIndicator(false)
}

onMounted(async () => {
  lastY = window.scrollY
  scrolled.value = lastY > 20
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)
  await updateIndicator(false)
  requestAnimationFrame(() => { indicator.ready = true })
  if (pillNav.value && 'ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(() => onResize())
    resizeObserver.observe(pillNav.value)
  }
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
  resizeObserver?.disconnect()
})
</script>

<template>
  <header ref="header" class="hdr" :class="{ 'is-hidden': hidden, 'is-scrolled': scrolled }" @focusin="hidden = false">
    <div class="wrap">
      <div class="row">
        <NuxtLink class="logo" :to="localePath('index')">
          <span class="mk" aria-hidden="true">ON</span>
          <span class="logo-text">ONDYX<span class="sr-only"> · {{ t('nav.home') }}</span></span>
        </NuxtLink>

        <nav ref="pillNav" class="pill" :class="{ still: !indicator.show }" :aria-label="t('nav.label')">
          <span class="indicator" aria-hidden="true" :style="indicatorStyle"></span>
          <NuxtLink
            v-for="item in navItems"
            :key="item.key"
            :ref="(el) => setItemRef(item.key, el)"
            :to="item.to"
            :aria-current="current(item)"
            @click="onNavClick(item)"
          >
            {{ t(`nav.${item.key}`) }}
          </NuxtLink>
        </nav>

        <div class="right">
          <LayoutLangToggle />
          <LayoutThemeToggle />
          <button
            ref="menuButton"
            class="menu-btn"
            type="button"
            :aria-expanded="menuOpen"
            aria-controls="mobile-menu"
            :aria-label="menuOpen ? t('nav.close') : t('nav.menu')"
            @click="toggleMenu"
          >
            <span aria-hidden="true">{{ menuOpen ? '×' : '☰' }}</span>
          </button>
        </div>
      </div>

      <nav
        v-show="menuOpen"
        id="mobile-menu"
        ref="menu"
        class="mnav"
        :aria-label="t('nav.mobileLabel')"
        @keydown.esc="closeMenu(true)"
      >
        <NuxtLink
          v-for="item in navItems"
          :key="item.key"
          :to="item.to"
          :aria-current="current(item)"
          @click="onNavClick(item)"
        >
          {{ t(`nav.${item.key}`) }}
        </NuxtLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.hdr {
  position: sticky;
  top: env(safe-area-inset-top, 0px);
  z-index: var(--z-header);
  padding-block: 14px;
  pointer-events: none;
}

/* Soft page-coloured veil behind the menu, so it stays readable over the content */
.hdr::before {
  content: '';
  position: absolute;
  inset: 0 0 -14px;
  z-index: -1;
  background: linear-gradient(var(--surface) 62%, transparent);
  opacity: 0;
  transition: opacity var(--duration-fast);
}

.is-scrolled:not(.is-hidden)::before {
  opacity: 1;
}

.row {
  display: grid;
  /* minmax(0, …): a long logo text truncates instead of pushing the menu off screen. */
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 16px;
}

.row > *,
.mnav {
  pointer-events: auto;
  transition: transform var(--duration-base) var(--ease-out), opacity var(--duration-fast);
}

.is-hidden .row > *,
.is-hidden .mnav {
  transform: translateY(-150%);
  opacity: 0;
}

.logo {
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  font-size: 15px;
  min-width: 0;
  max-width: 100%;
  text-decoration: none;
  white-space: nowrap;
}

.logo-text {
  min-width: 0;
  overflow: hidden;
  /* Letter spacing also follows the last letter: taken off the right side to centre the name. */
  padding: 6px calc(14px - 0.3em) 6px 14px;
  border-radius: var(--radius-full);
  background: var(--surface-inverse);
  color: var(--ink-inverse);
  letter-spacing: 0.3em;
  text-overflow: ellipsis;
}

.mk {
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  background: var(--marker);
  color: var(--on-marker);
  display: grid;
  place-items: center;
  font: 800 13px/1 var(--font-display);
  letter-spacing: 0.02em;
}
.pill {
  position: relative;
  display: flex;
  gap: 2px;
  padding: var(--space-1);
  border: 1px solid var(--line);
  border-radius: var(--radius-full);
  background: color-mix(in srgb, var(--surface) 94%, transparent);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
}

.indicator {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 0;
  border-radius: var(--radius-full);
  background: var(--marker);
  pointer-events: none;
  will-change: transform, width;
}

.pill a,
.mnav a {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: var(--radius-full);
  text-decoration: none;
  font-size: 14.5px;
  transition: background var(--duration-fast), color var(--duration-fast);
}

.pill a {
  position: relative;
  z-index: 1;
}

.pill a:hover:not([aria-current]) {
  background: var(--surface-sunken);
}

.pill a[aria-current='page'],
.pill a[aria-current='true'] {
  color: var(--on-marker);
}

/* Until the moving indicator is placed (loading, no JavaScript), the item carries its own colour. */
.still a[aria-current] {
  background: var(--marker);
}

.right {
  justify-self: end;
  display: flex;
  align-items: center;
  gap: 8px;
}

.menu-btn {
  display: none;
  width: 42px;
  height: 42px;
  border: 0;
  border-radius: 50%;
  background: var(--ink);
  color: var(--on-ink);
  font-size: 16px;
  cursor: pointer;
}

.mnav {
  display: grid;
  gap: 4px;
  margin-top: 10px;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--surface-raised);
  box-shadow: var(--shadow-menu);
}

.mnav a {
  padding: 12px 14px;
  border-radius: var(--radius-md);
  font-size: 16px;
  font-weight: 500;
}

.mnav a[aria-current='page'],
.mnav a[aria-current='true'] {
  background: var(--marker);
  color: var(--on-marker);
  transition: background var(--duration-base) var(--ease-out), color var(--duration-base) var(--ease-out);
}

@media (min-width: 900px) {
  .mnav {
    display: none !important;
  }
}

@media (max-width: 899px) {
  .row {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .pill {
    display: none;
  }

  .menu-btn {
    display: grid;
    place-items: center;
  }
}

/* Small phones: the name tightens instead of ending with "…" */
@media (max-width: 389px) {
  .row {
    gap: 10px;
  }

  .logo {
    gap: 8px;
  }

  .logo-text {
    padding-inline: 11px calc(11px - 0.16em);
    letter-spacing: 0.16em;
  }
}

/* No room left: the ON mark stands alone, the name stays for screen readers. */
@media (max-width: 349px) {
  .logo-text {
    position: absolute;
    clip-path: inset(50%);
  }
}
</style>
