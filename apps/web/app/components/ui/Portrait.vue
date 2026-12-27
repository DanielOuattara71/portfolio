<script setup lang="ts">
/** Portrait photo (4:5), from the admin settings. Not rendered at all while there is no photo. */
defineProps<{ src: string; srcset?: string | null; alt: string }>()
</script>

<template>
  <div class="portrait">
    <img :src="src" :srcset="srcset ?? undefined" sizes="(max-width: 759px) 320px, 420px" :alt="alt" loading="lazy" decoding="async" />
  </div>
</template>

<style scoped>
.portrait {
  position: relative;
  overflow: hidden;
  aspect-ratio: 4 / 5;
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lift);
}

img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
