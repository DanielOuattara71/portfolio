<script setup lang="ts">
const { t } = useI18n()
const blocks = useTextBlocks()
const defaults = useLegalDefaults('legal')
const sections = computed(() => blocks.value.legal ?? defaults.value)
usePageSeo({ title: () => t('pages.legal.title'), description: () => t('pages.legal.description'), robots: 'noindex' })
</script>

<template>
  <LegalDoc :title="t('pages.legal.title')" :sections="sections" />
</template>
