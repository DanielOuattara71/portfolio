<script setup lang="ts">
import type { TechTile } from '~/composables/useContent'

/** Technology tile: brand logo when the admin has one, otherwise the first letter. Decorative. */
defineProps<{ tile: TechTile }>()
</script>

<template>
  <span class="ti" :class="{ letter: !tile.path }" :style="tile.path ? { background: tile.bg ?? undefined } : undefined" aria-hidden="true">
    <svg v-if="tile.path" viewBox="0 0 24 24" :style="{ fill: tile.fg ?? undefined }"><path :d="tile.path" /></svg>
    <template v-else>{{ tile.name.charAt(0).toUpperCase() }}</template>
  </span>
</template>

<style scoped>
.ti {
  --size: 2.4em;
  flex: none;
  display: grid;
  place-items: center;
  width: var(--size);
  height: var(--size);
  border-radius: 28%;
}

svg {
  width: 56%;
  height: 56%;
}

.letter {
  background: var(--cover-dark);
  color: var(--marker);
  font-weight: 700;
  box-shadow: inset 0 0 0 1px var(--line-inverse);
}
</style>
