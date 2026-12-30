<script setup lang="ts">
/**
 * The name (ONDYX, or the display name set in the admin) at the full width of its container.
 * Decorative: the accessible name is given by the page title. `rise`: letters come up one by one.
 */
const props = withDefaults(defineProps<{ words: string[]; rise?: boolean }>(), { rise: false })
const size = computed(() => wordmarkSize(props.words))
/** Accents on capitals need room above the letters. */
const accented = computed(() => /[À-ÖØ-Þ]/.test(props.words.join('').toUpperCase()))
</script>

<template>
  <span class="wm" :class="{ rise, accented }" :style="{ '--wm': size }" aria-hidden="true">
    <span v-for="(word, w) in words" :key="w" class="line">
      <span v-for="(letter, i) in [...word]" :key="i" class="l" :style="{ '--i': i + w * 3 }"><span :style="{ margin: letterTrim([...word], i) }">{{ letter }}</span></span>
    </span>
  </span>
</template>

<style scoped>
.wm {
  display: block;
  container-type: inline-size;
}

.line {
  display: flex;
  justify-content: space-between;
  font: 800 calc(var(--wm) * 1cqw)/0.74 var(--font-display);
  text-transform: uppercase;
}

.accented .line {
  line-height: 1;
}

.line + .line {
  margin-top: 0.06em;
}

/* Cut top and bottom only, for the letters to rise: a cut on the sides would trim the Y and the X. */
.l {
  display: block;
  overflow-x: visible;
  overflow-y: clip;
  overflow-clip-margin: 2px;
  padding-block: 0.025em;
}

.l > span {
  display: block;
}

html[data-motion] .rise .l > span {
  animation: rise 850ms var(--ease-out) calc(var(--i) * 55ms) backwards;
}

@keyframes rise {
  from {
    transform: translateY(105%);
  }
}
</style>
