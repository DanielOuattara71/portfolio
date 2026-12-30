<script setup lang="ts">
import { SKILL_LEVELS } from '@portfolio/shared/constants'

/** Expertise page: fields, honest skill matrix, detailed services, project band (docs/10-maquettes.md §5). */
const { t } = useI18n()
const localePath = useLocalePath()
const domains = useDomains()
const skills = useSkills()
const services = useServices()
const blocks = useTextBlocks()
const expLead = computed(() => blocks.value.introExpertise?.lead ?? null)
const skillsLead = computed(() => blocks.value.introExpertise?.skillsLead ?? null)
const svcTitle = computed(() => blocks.value.introServices?.servicesTitle ?? t('expertisePage.services'))
const svcLead = computed(() => blocks.value.introServices?.servicesLead ?? null)

const columns = computed(() => SKILL_LEVELS.map((level) => ({ level, items: skills.value.filter((s) => s.level === level) })))

usePageSeo({ title: () => blocks.value.seoExpertise?.title ?? t('pages.expertise.title'), description: () => blocks.value.seoExpertise?.description ?? t('pages.expertise.description') })
</script>

<template>
  <div>
    <section class="wrap head">
      <UiSectionTitle tag="h1" :title="t('pages.expertise.route')" :count="t('expertisePage.domainsCount', { n: domains.length })">
        <template v-if="expLead"><template v-for="(seg, i) in expLead" :key="i"><span v-if="seg.accent" class="acc">{{ seg.text }}</span><template v-else>{{ seg.text }}</template></template></template>
        <template v-else>{{ t('expertisePage.lead') }}</template>
      </UiSectionTitle>
      <ul v-reveal="'stagger'" class="domains">
        <li v-for="d in domains" :key="d.key">
          <h2>{{ d.name }}</h2>
          <p>{{ d.description }}</p>
          <UiLevelTag :level="d.level" />
        </li>
      </ul>
    </section>

    <section class="sec" aria-labelledby="exp-skills">
      <div class="wrap">
        <div class="panel panel--light">
          <UiSectionTitle id="exp-skills" :title="t('expertisePage.skills')" :count="t('expertisePage.skillsCount')">
            <template v-if="skillsLead"><template v-for="(seg, i) in skillsLead" :key="i"><span v-if="seg.accent" class="acc">{{ seg.text }}</span><template v-else>{{ seg.text }}</template></template></template>
            <template v-else>{{ t('expertisePage.skillsLead') }}</template>
          </UiSectionTitle>
          <div v-reveal="'stagger'" class="matrix">
            <div v-for="col in columns" :key="col.level" class="mcol">
              <h3><UiLevelTag :level="col.level" long /><span class="n">{{ col.items.length }}</span></h3>
              <ul class="skills">
                <li v-for="s in col.items" :key="s.name">
                  <NuxtLink
                    v-if="s.projectCount && s.stackKey"
                    class="skill"
                    :to="localePath({ name: 'projets', query: { q: s.stackKey } })"
                  >
                    <UiTechIcon v-if="s.tile?.path" :tile="s.tile" />{{ s.name }} <span class="p">· {{ t('expertisePage.projectsUsing', { n: s.projectCount }, s.projectCount) }}</span>
                  </NuxtLink>
                  <span v-else class="skill"><UiTechIcon v-if="s.tile?.path" :tile="s.tile" />{{ s.name }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="sec" aria-labelledby="exp-services">
      <div class="wrap">
        <UiSectionTitle id="exp-services" :title="svcTitle" :count="`[${services.length}]`">
          <template v-if="svcLead"><template v-for="(seg, i) in svcLead" :key="i"><span v-if="seg.accent" class="acc">{{ seg.text }}</span><template v-else>{{ seg.text }}</template></template></template>
          <template v-else>{{ t('expertisePage.servicesLead') }}</template>
        </UiSectionTitle>
        <div v-reveal="'stagger'" class="svc">
          <article v-for="s in services" :key="s.title" class="card is-inverse">
            <h3>{{ s.title }}</h3>
            <p>{{ s.description }}</p>
            <ul>
              <li v-for="c in s.cases" :key="c">{{ c }}</li>
            </ul>
            <dl class="fields">
              <dt>{{ t('fields.deliverables') }}</dt>
              <dd>{{ s.deliverables }}</dd>
              <template v-if="s.projects.length">
                <dt>{{ t('fields.projects') }}</dt>
                <dd class="links">
                  <NuxtLink v-for="p in s.projects" :key="p.id" :to="localePath({ name: 'projets-slug', params: { slug: p.slug } })">{{ p.name }}</NuxtLink>
                </dd>
              </template>
            </dl>
          </article>
        </div>
      </div>
    </section>

    <SectionsProjectBand />
  </div>
</template>

<style scoped>
.head {
  position: relative;
  z-index: 2;
  padding-block: 40px 8px;
}

.domains {
  margin: 0;
  padding: 0;
  list-style: none;
}

.domains li {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1.2fr) minmax(0, 190px);
  gap: 10px 32px;
  align-items: center;
  padding-block: clamp(20px, 2vw, 30px);
  border-top: 1px solid var(--line);
}

.domains li:last-child {
  border-bottom: 1px solid var(--line);
}

.domains h2 {
  font: 700 clamp(24px, 2.9vw, 42px)/1.06 var(--font-display);
  letter-spacing: -0.035em;
  text-wrap: balance;
}

.domains p {
  max-width: 48ch;
  color: var(--ink-muted);
}

.domains :deep(.tag) {
  justify-self: end;
}

.matrix {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr) minmax(0, 1fr);
  gap: 32px clamp(20px, 2.6vw, 40px);
}

.mcol {
  display: grid;
  align-content: start;
  gap: 18px;
  padding-top: 16px;
  border-top: 2px solid var(--ink);
}

.mcol h3 {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin: 0;
}

.n {
  font: 600 15px/1 var(--font-body);
  font-variant-numeric: tabular-nums;
  color: var(--ink-muted);
}

.skills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.skill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 5px 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius-full);
  font: 500 15px/1.3 var(--font-body);
  text-decoration: none;
  transition: border-color var(--duration-fast), background var(--duration-fast);
}

.skill:has(.ti) {
  padding-left: 6px;
}

.skill :deep(.ti) {
  --size: 28px;
  border-radius: 50%;
}

a.skill:hover {
  border-color: var(--ink);
  background: var(--surface-sunken);
}

.p {
  font-weight: 400;
  font-size: 14px;
  color: var(--ink-muted);
}

.svc {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: clamp(22px, 2.6vw, 38px);
  border-radius: 24px;
}

.card h3 {
  margin: 0;
  font: 700 clamp(24px, 2.5vw, 36px)/1.08 var(--font-display);
  letter-spacing: -0.035em;
}

.card > p {
  font: 500 17px/1.45 var(--font-body);
}

.card ul {
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--ink-inverse-muted);
}

.card li {
  position: relative;
  padding-block: 3px;
  padding-left: 20px;
}

.card li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.9em;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--marker);
}

.fields {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: baseline;
  gap: 6px 16px;
  margin: auto 0 0;
  padding-top: 16px;
  border-top: 1px solid var(--line-inverse);
  font-size: 15px;
  line-height: 1.5;
}

.fields dt {
  color: var(--ink-inverse-muted);
}

.fields dd {
  margin: 0;
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 0 12px;
}

/* Touch targets of at least 24px high (WCAG 2.5.8). */
.links a {
  display: inline-block;
  padding-block: 4px;
}

@media (max-width: 899px) {
  .domains li {
    grid-template-columns: minmax(0, 1fr);
  }

  .domains :deep(.tag) {
    justify-self: start;
    margin-top: 4px;
  }

  .matrix,
  .svc {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
