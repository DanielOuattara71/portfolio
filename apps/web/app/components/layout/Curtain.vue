<script setup lang="ts">
/** Page transition curtain (motion M-07). Driven by composables/usePageTransition.ts. */
</script>

<template>
  <div id="curtain" class="curtain" aria-hidden="true">
    <div class="route-wrap">
      <span id="curtain-name" class="route" />
      <span class="ondyx" aria-hidden="true">ONDYX</span>
    </div>
  </div>
</template>

<style scoped>
.curtain {
  position: fixed;
  inset: 0;
  z-index: var(--z-intro);
  display: grid;
  place-items: center;
  background: var(--surface-inverse);
  color: var(--ink-inverse);
  clip-path: inset(100% 0% 0% 0%);
  pointer-events: none;
  visibility: hidden;
}

.route-wrap {
  display: grid;
  justify-items: center;
  gap: 18px;
}

.route {
  color: var(--marker);
  font: 600 clamp(20px, 2.4vw, 36px)/1.1 var(--font-display);
  letter-spacing: -0.03em;
}

.ondyx {
  font: 800 clamp(46px, 11vw, 148px)/1 var(--font-display);
  letter-spacing: 0.35em;
  padding-left: 0.35em;
  color: var(--ink-inverse);
}
</style>
