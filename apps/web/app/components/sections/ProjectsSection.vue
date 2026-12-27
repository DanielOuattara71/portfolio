<script setup lang="ts">
/** /PROJECTS on the home page: the projects marked "shown on the home page" in the admin, in their order. */
const { t } = useI18n()
const localePath = useLocalePath()
const projects = useProjects()
const featured = computed(() => projects.value.filter((p) => p.featured))
const blocks = useTextBlocks()
const homeTitle = computed(() => blocks.value.introProjects?.homeTitle ?? t('home.projects.title'))
const homeLead = computed(() => blocks.value.introProjects?.homeLead ?? null)
</script>

<template>
  <section class="sec" aria-labelledby="home-projects">
    <div class="wrap">
      <UiSectionTitle id="home-projects" :title="homeTitle">
        <template v-if="homeLead">
          <template v-for="(seg, i) in homeLead" :key="i"><span v-if="seg.accent" class="acc">{{ seg.text }}</span><template v-else>{{ seg.text }}</template></template>
        </template>
        <i18n-t v-else keypath="home.projects.lead" scope="global">
          <template #accent><span class="acc">{{ t('home.projects.leadAccent') }}</span></template>
        </i18n-t>
      </UiSectionTitle>
      <SectionsProjectRecords id="home-query" :projects="featured" />
      <!-- Only useful when some projects are not on the home page. -->
      <UiButton v-if="projects.length > featured.length" class="all" :label="t('cta.allProjects')" :to="localePath('projets')" variant="secondary" />
    </div>
  </section>
</template>

<style scoped>
.all {
  margin-top: var(--space-5);
}
</style>
