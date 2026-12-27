<script setup lang="ts">
const { t } = useI18n()
const blocks = useTextBlocks()

usePageSeo({
  title: () => blocks.value.seoHome?.title ?? null,
  description: () => blocks.value.seoHome?.description ?? t('pages.home.description'),
})
</script>

<template>
  <div>
    <SectionsHero />
    <SectionsProjectsSection />
    <SectionsTechGraph />
    <SectionsProfileSection />
    <SectionsServicesAccordion />
    <SectionsBackgroundSection />
    <SectionsApproachSection heading-id="home-approach" />
    <SectionsProjectBand />
  </div>
</template>
