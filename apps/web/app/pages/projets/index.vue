<script setup lang="ts">
/** Projects page: all records with domain filter and text query (docs/07-contenus.md §3, 10-maquettes.md §2). */
const { t } = useI18n()
const projects = useProjects()
const blocks = useTextBlocks()
const pageLead = computed(() => blocks.value.introProjects?.pageLead ?? null)

usePageSeo({ title: () => blocks.value.seoProjects?.title ?? t('pages.projects.title'), description: () => blocks.value.seoProjects?.description ?? t('pages.projects.description') })
</script>

<template>
  <section class="wrap page" aria-labelledby="projects-title">
    <UiSectionTitle
      id="projects-title"
      tag="h1"
      :title="t('pages.projects.route')"
      :count="t('projects.count', { n: projects.length }, projects.length)"
    >
      <template v-if="pageLead"><template v-for="(seg, i) in pageLead" :key="i"><span v-if="seg.accent" class="acc">{{ seg.text }}</span><template v-else>{{ seg.text }}</template></template></template>
      <template v-else>{{ t('projectsPage.lead') }}</template>
    </UiSectionTitle>

    <SectionsProjectRecords id="projects-query" :projects="projects" heading-level="h2" />
  </section>
</template>

<style scoped>
.page {
  position: relative;
  z-index: 2;
  padding-block: 40px 64px;
}
</style>
