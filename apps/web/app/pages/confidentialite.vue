<script setup lang="ts">
const { t } = useI18n()
const blocks = useTextBlocks()
const defaults = useLegalDefaults('privacy')
const sections = computed(() => blocks.value.privacy ?? defaults.value)
usePageSeo({ title: () => t('pages.privacy.title'), description: () => t('pages.privacy.description'), robots: 'noindex' })
</script>

<template>
  <LegalDoc :title="t('pages.privacy.title')" :sections="sections" />
</template>
