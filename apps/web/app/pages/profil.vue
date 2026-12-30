<script setup lang="ts">
/** Profile page: presentation, practical facts, vision, approach and detailed background (docs/10-maquettes.md §4). */
const { t } = useI18n()
const localePath = useLocalePath()
const site = useSite()
const profile = useProfile()
const bg = useBackground()
const facts = computed(() => profile.value.facts.filter((f) => f.value))
const blocks = useTextBlocks()
const bgTitle = computed(() => blocks.value.introProfile?.pageTitle ?? t('profilePage.background'))
const bgLead = computed(() => blocks.value.introProfile?.pageLead ?? null)
const { locale } = useI18n()
const published = usePublished()
const certifications = computed(() =>
  published.value.certifications.map(({ doc }) => ({
    name: doc.name[locale.value === 'fr' ? 'fr' : 'en'],
    issuer: doc.issuer,
    issuedOn: doc.issuedOn,
    credentialUrl: doc.credentialUrl,
  })),
)

usePageSeo({ title: () => blocks.value.seoProfile?.title ?? t('pages.profile.title'), description: () => blocks.value.seoProfile?.description ?? t('pages.profile.description') })
</script>

<template>
  <div>
    <section class="wrap head">
      <UiSectionTitle tag="h1" :title="t('pages.profile.route')" />
      <div class="intro">
        <div class="txt">
          <UiRichText :paragraphs="profile.long" />
          <div class="actions">
            <UiButton v-if="site.cvUrl" :label="t('cta.cv')" roll-label="cv.pdf" :href="site.cvUrl" icon="↓" />
            <UiButton :label="t('cta.contact')" :to="localePath('contact')" :variant="site.cvUrl ? 'secondary' : 'primary'" />
          </div>
        </div>
        <SectionsCardStack class="cards" />
      </div>
      <dl v-if="facts.length" v-reveal="'stagger'" class="facts">
        <div v-for="f in facts" :key="f.label" class="fact">
          <dt>{{ f.label }}</dt>
          <dd>{{ f.value }}</dd>
        </div>
      </dl>
    </section>

    <section class="sec" aria-labelledby="profile-vision">
      <div class="wrap">
        <div class="panel vision-panel">
          <UiSectionTitle id="profile-vision" :title="t('profilePage.vision')" />
          <p v-reveal="'lines'" class="vision">{{ profile.vision }}</p>
        </div>
      </div>
    </section>

    <SectionsApproachSection heading-id="profile-approach" />

    <section id="parcours" class="sec" aria-labelledby="profile-background">
      <div class="wrap">
        <div class="panel is-inverse">
          <UiSectionTitle id="profile-background" :title="bgTitle">
            <template v-if="bgLead"><template v-for="(seg, i) in bgLead" :key="i"><span v-if="seg.accent" class="acc">{{ seg.text }}</span><template v-else>{{ seg.text }}</template></template></template>
            <template v-else>{{ t('profilePage.backgroundLead') }}</template>
          </UiSectionTitle>
          <template v-for="group in (['experience', 'education'] as const)" :key="group">
            <h3 v-if="bg[group].length" class="group">{{ t(`profilePage.${group}`) }}</h3>
            <ul v-reveal="'stagger'" class="timeline">
              <li v-for="item in bg[group]" :key="item.org">
                <div class="who">
                  <h4>{{ item.org }}</h4>
                  <UiBadge variant="id">{{ item.kind }}</UiBadge>
                </div>
                <div class="what">
                  <p class="role">{{ item.role }}</p>
                  <p v-if="item.details" class="details">{{ item.details }}</p>
                  <NuxtLink v-if="item.project" class="more" :to="localePath({ name: 'projets-slug', params: { slug: item.project.slug } })">
                    {{ t('profilePage.caseStudy', { name: item.project.name }) }}&nbsp;→
                  </NuxtLink>
                </div>
                <p class="when">{{ item.period }}</p>
              </li>
            </ul>
          </template>
          <template v-if="certifications.length">
            <h3 class="group">{{ t('profilePage.certifications') }}</h3>
            <ul v-reveal="'stagger'" class="timeline">
              <li v-for="cert in certifications" :key="cert.name">
                <div class="who"><h4>{{ cert.name }}</h4></div>
                <div class="what">
                  <p class="role">{{ cert.issuer }}</p>
                  <a v-if="cert.credentialUrl" class="more" :href="cert.credentialUrl" target="_blank" rel="noopener noreferrer">{{ t('profilePage.verify') }} ↗<span class="sr-only"> ({{ t('a11y.newTab') }})</span></a>
                </div>
                <p class="when">{{ cert.issuedOn ? cert.issuedOn.slice(0, 4) : '' }}</p>
              </li>
            </ul>
          </template>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.head {
  position: relative;
  z-index: 2;
  padding-block: 40px 24px;
}

.intro {
  display: grid;
  grid-template-columns: minmax(0, 1fr) min(330px, 27vw);
  gap: clamp(40px, 9vw, 150px);
  align-items: center;
  /* Room for the cards that stick out behind the first one */
  padding-right: 46px;
}

.txt {
  display: grid;
  gap: 28px;
  max-width: 68ch;
  font-size: 18px;
}

/* The first paragraph introduces, the others explain. */
.txt :deep(p:first-child) {
  font: 500 clamp(20px, 1.9vw, 27px)/1.4 var(--font-body);
  letter-spacing: -0.01em;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 24px 20px;
  margin: clamp(48px, 5vw, 72px) 0 0;
}

.fact {
  display: grid;
  align-content: start;
  gap: 6px;
  padding-top: 16px;
  border-top: 2px solid var(--ink);
}

.fact dt {
  font-size: 14px;
  color: var(--ink-muted);
}

.fact dd {
  margin: 0;
  font: 600 18px/1.35 var(--font-body);
}

.vision-panel {
  background: var(--marker);
  color: var(--on-marker);
}

.vision {
  max-width: 24ch;
  font: 700 clamp(28px, 4.2vw, 64px)/1.08 var(--font-display);
  letter-spacing: -0.04em;
}

.group {
  margin: 36px 0 14px;
  font: 400 15px/1.3 var(--font-body);
  color: var(--ink-inverse-muted);
}

.timeline {
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
}

.timeline > li {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.4fr) minmax(0, 110px);
  gap: 12px 32px;
  padding-block: 26px;
  border-top: 1px solid var(--line-inverse);
}

.who {
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  align-items: center;
  gap: 8px 14px;
}

h4 {
  margin: 0;
  font: 700 clamp(23px, 2.8vw, 40px)/1.1 var(--font-display);
  letter-spacing: -0.03em;
}

.what {
  display: grid;
  align-content: start;
  gap: 8px;
}

.role {
  font-size: 18px;
  line-height: 1.45;
}

.details,
.when {
  color: var(--ink-inverse-muted);
}

.when {
  font-size: 15px;
  text-align: right;
}

.what .more {
  margin-top: 6px;
  justify-self: start;
}

@media (max-width: 899px) {
  .intro {
    grid-template-columns: minmax(0, 1fr);
    gap: 52px;
    padding: 0;
  }

  /* The tilted cards at the back stay on screen */
  .cards {
    margin-right: 46px;
  }

  .timeline > li {
    grid-template-columns: minmax(0, 1fr);
  }

  .when {
    text-align: left;
  }
}

/* Tablet: the cards stay beside the text, at their own size */
@media (min-width: 700px) and (max-width: 899px) {
  .intro {
    grid-template-columns: minmax(0, 1fr) 260px;
    gap: 36px;
    padding-right: 34px;
  }

  .cards {
    margin-right: 0;
  }
}
</style>
