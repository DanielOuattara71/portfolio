<script setup lang="ts">
/** Curtain shown when a case study opens (motion M-07). Driven by composables/usePageTransition.ts. */
const display = useDisplayName()
</script>

<template>
  <div id="curtain" class="curtain" aria-hidden="true">
    <span id="curtain-name" class="name" />
    <UiWordmark :words="display.words" />
  </div>
</template>

<style scoped>
.curtain {
  position: fixed;
  inset: 0;
  z-index: var(--z-intro);
  display: grid;
  align-content: end;
  gap: 1vw;
  padding: 3vw;
  background: var(--cover-ink);
  color: var(--ink-inverse);
  clip-path: inset(100% 0% 0% 0%);
  pointer-events: none;
  visibility: hidden;
}

.name {
  color: var(--marker);
  font: 600 clamp(20px, 2.4vw, 36px)/1.1 var(--font-display);
  letter-spacing: -0.03em;
}
</style>
