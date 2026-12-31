<script setup lang="ts">
/**
 * Home hero (motion M-02): the name at full width, its end breaking into data dots, then one sentence
 * and two buttons. Everything is animated in CSS, so the texts are readable at the first paint.
 */
const { t } = useI18n()
const { homeTo } = useHomeAnchor()
const site = useSite()
const content = useHomeContent()
const display = useDisplayName()

/** "Name · professional title", without repeating the brand above. */
const who = computed(() => [site.name, content.value.eyebrow].filter((x) => x && x !== display.value.text).join(' · '))
/** The dots are drawn for a single word about as long as ONDYX; other names stay solid. */
const dots = computed(() => display.value.words.length === 1 && display.value.text.length >= 4 && display.value.text.length <= 7)
/** Back button: the page comes back as it was, without playing its entrance again. */
const still = useNavKind().value === 'fade'
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <div class="wrap">
      <div class="name" :class="{ dots, 'to-data': dots && !still }">
        <UiWordmark :words="display.words" :rise="!still" />
      </div>
      <div class="intro">
        <div>
          <div class="who">
            <p v-if="who" class="eyebrow">{{ who }}</p>
            <UiStatusPill v-if="site.available" :label="site.availability" />
          </div>
          <h1 id="hero-title">{{ content.lead }}</h1>
        </div>
        <div>
          <p class="value">
            <template v-for="(seg, i) in content.value" :key="i"><span v-if="seg.accent" class="acc">{{ seg.text }}</span><template v-else>{{ seg.text }}</template></template>
          </p>
          <div class="actions">
            <UiButton v-magnetic :label="t('cta.projects')" :to="homeTo('home-projects')" icon="↗" />
            <UiButton v-if="site.cvUrl" :label="t('cta.cv')" roll-label="cv.pdf" :href="site.cvUrl" variant="secondary" />
            <UiButton v-else :label="t('cta.readProfile')" :to="homeTo('home-profile')" variant="secondary" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  z-index: 2;
  padding-top: 10px;
}

/* The mask is stretched over this box: a little side room keeps the first letter whole. */
.name {
  margin-inline: -0.6vw;
  padding-inline: 0.6vw;
}

html[data-motion] .to-data {
  animation: to-data 1.5s var(--ease-in-out) 350ms backwards;
}

@keyframes to-data {
  from {
    -webkit-mask-position: 0 0;
    mask-position: 0 0;
  }
}

.intro {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(300px, 440px);
  align-items: end;
  gap: 32px 64px;
  margin-top: clamp(36px, 5vw, 76px);
  padding-bottom: clamp(24px, 3.5vw, 56px);
}

.who {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
}

.eyebrow {
  font: 600 clamp(17px, 1.4vw, 20px)/1.6 var(--font-body);
}

h1 {
  margin-top: 10px;
  font: 700 clamp(34px, 5vw, 74px)/1.02 var(--font-display);
  letter-spacing: -0.035em;
}

.value {
  font-size: 17px;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 24px;
}

@media (max-width: 899px) {
  .intro {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
    margin-top: 30px;
    padding-bottom: 20px;
  }

  h1 {
    font-size: clamp(34px, 9.6vw, 60px);
  }
}

/* One row from the start: the wider fallback font would wrap the buttons, then shift the page. */
@media (min-width: 375px) {
  .actions {
    flex-wrap: nowrap;
  }
}
</style>
