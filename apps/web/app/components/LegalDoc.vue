<script setup lang="ts">
/** Legal notice and privacy policy: the text published in the admin, or the default one (useLegalDefaults). */
defineProps<{ title: string; sections: { kind: string; text: string }[] }>()
const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <section class="wrap page">
    <UiSectionTitle tag="h1" :title="title" />
    <div class="doc">
      <template v-for="(s, i) in sections" :key="i">
        <h2 v-if="s.kind === 'h2'">{{ s.text }}</h2>
        <p v-else>{{ s.text }}</p>
      </template>
      <div class="ask">
        <UiButton :label="t('cta.contact')" :to="localePath('contact')" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.page {
  position: relative;
  z-index: 2;
  padding-block: 40px 64px;
}

.doc {
  display: grid;
  gap: 12px;
  max-width: 68ch;
}

.doc h2 {
  margin-top: 20px;
  font: 700 24px/1.2 var(--font-display);
  letter-spacing: -0.02em;
}

.doc p {
  font-size: 16px;
  line-height: 1.65;
  color: var(--ink-muted);
}

.ask {
  margin-top: 20px;
}
</style>
