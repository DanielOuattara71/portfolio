<script setup lang="ts">
/** Data badge (design system: Badge). `id` = record identifier on marker, `kind` = on dark surfaces. */
withDefaults(defineProps<{ variant?: 'default' | 'id' | 'kind' }>(), { variant: 'default' })
</script>

<template>
  <span class="badge" :class="`badge--${variant}`"><slot /></span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  padding: 5px 11px;
  border-radius: var(--radius-full);
  background: var(--surface-raised);
  color: var(--ink);
  font: 500 13px/1.3 var(--font-data);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ink) 10%, transparent);
}

.badge--id,
.badge--kind {
  background: var(--marker);
  color: var(--on-marker);
}

.badge--kind {
  padding: 4px 10px;
}
</style>
