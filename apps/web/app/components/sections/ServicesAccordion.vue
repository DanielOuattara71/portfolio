<script setup lang="ts">
/** /SERVICES: one open row at a time, the first open on load (design system: ServiceAccordion; M-14). */
const { t } = useI18n()
const localePath = useLocalePath()
const services = useServices()
const open = ref(0)
const blocks = useTextBlocks()
const homeTitle = computed(() => blocks.value.introServices?.homeTitle ?? t('home.services.title'))
const homeLead = computed(() => blocks.value.introServices?.homeLead ?? null)

function toggle(i: number) {
  open.value = open.value === i ? -1 : i
}
</script>

<template>
  <section class="sec" aria-labelledby="home-services">
    <div class="wrap">
      <div class="panel panel--light">
        <UiSectionTitle id="home-services" :title="homeTitle">
          <template v-if="homeLead">
            <template v-for="(seg, i) in homeLead" :key="i"><span v-if="seg.accent" class="acc">{{ seg.text }}</span><template v-else>{{ seg.text }}</template></template>
          </template>
          <i18n-t v-else keypath="home.services.lead" scope="global">
            <template #accent><span class="acc">{{ t('home.services.leadAccent') }}</span></template>
          </i18n-t>
        </UiSectionTitle>

        <ul class="acc-list">
          <li v-for="(s, i) in services" :key="s.title" :class="{ open: open === i }">
            <h3>
              <button
                :id="`svc-h-${i}`"
                class="head"
                type="button"
                :aria-expanded="open === i"
                :aria-controls="`svc-p-${i}`"
                @click="toggle(i)"
              >
                <span class="t">{{ s.title }}</span>
                <span class="ic" aria-hidden="true" />
              </button>
            </h3>
            <div :id="`svc-p-${i}`" class="content" role="region" :aria-labelledby="`svc-h-${i}`">
              <div>
                <div class="box is-inverse">
                  <div>
                    <p class="what">{{ s.description }}</p>
                    <ul class="cases">
                      <li v-for="c in s.cases" :key="c">{{ c }}</li>
                    </ul>
                  </div>
                  <dl class="more-info">
                    <div v-if="s.deliverables"><dt>{{ t('fields.deliverables') }}</dt><dd>{{ s.deliverables }}</dd></div>
                    <div v-if="s.projects.length">
                      <dt>{{ t('fields.projects') }}</dt>
                      <dd class="linked"><NuxtLink v-for="p in s.projects" :key="p.id" :to="localePath({ name: 'projets-slug', params: { slug: p.slug } })">{{ p.name }}</NuxtLink></dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.acc-list {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--line);
}

.acc-list > li {
  border-bottom: 1px solid var(--line);
}

h3 {
  margin: 0;
}

.head {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 22px 0;
  border: 0;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.t {
  font: 600 clamp(21px, 3.7vw, 52px)/1.05 var(--font-display);
  letter-spacing: -0.04em;
  text-transform: uppercase;
  transition: transform var(--duration-base) var(--ease-out);
}

@media (hover: hover) {
  .head:hover .t {
    transform: translateX(12px);
  }
}

.ic {
  position: relative;
  flex: none;
  width: 48px;
  height: 48px;
  border: 1px solid var(--ink);
  border-radius: 50%;
  transition: transform var(--duration-base) var(--ease-out), background var(--duration-fast);
}

.ic::before,
.ic::after {
  content: '';
  position: absolute;
  inset: 50% 15px auto;
  height: 2px;
  margin-top: -1px;
  background: currentColor;
}

.ic::after {
  transform: rotate(90deg);
}

.open .ic {
  transform: rotate(45deg);
  background: var(--marker);
  color: var(--on-marker);
  border-color: var(--marker);
}

.content {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows var(--duration-slow) var(--ease-out);
}

.open .content {
  grid-template-rows: 1fr;
}

.content > div {
  overflow: hidden;
}

/* Closed panels are not reachable by keyboard or screen readers */
li:not(.open) .content > div {
  visibility: hidden;
  transition: visibility 0s var(--duration-slow);
}

.box {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 24px 56px;
  margin-bottom: 24px;
  padding: clamp(20px, 2.6vw, 36px);
  border-radius: 20px;
}

.what {
  margin-bottom: 14px;
  font: 500 clamp(18px, 1.6vw, 23px)/1.35 var(--font-body);
}

.cases {
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--ink-inverse-muted);
}

.cases li {
  position: relative;
  padding-block: 4px;
  padding-left: 20px;
}

.cases li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.95em;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--marker);
}

.more-info {
  display: grid;
  align-content: start;
  gap: 10px;
  margin: 0;
  font-size: 14.5px;
  line-height: 1.45;
}

.more-info div {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr);
  gap: 10px;
}

.more-info dt {
  color: var(--ink-inverse-muted);
}

.more-info dd {
  margin: 0;
  font-weight: 500;
}

.linked {
  display: flex;
  flex-wrap: wrap;
  gap: 0 16px;
}

/* Touch targets of at least 24px high (WCAG 2.5.8). */
.linked a {
  display: inline-block;
  padding-block: 3px;
  margin-top: -3px;
}

@media (max-width: 899px) {
  .box {
    grid-template-columns: minmax(0, 1fr);
  }

  .ic {
    width: 44px;
    height: 44px;
  }

  .ic::before,
  .ic::after {
    inset-inline: 13px;
  }
}
</style>
