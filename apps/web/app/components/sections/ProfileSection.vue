<script setup lang="ts">
/** /PROFILE on the home page: short presentation, facts, cards, and the five fields with their honest level. */
const { t } = useI18n()
const localePath = useLocalePath()
const profile = useProfile()
const hero = useHomeContent()
const domains = useDomains()
const blocks = useTextBlocks()
const homeTitle = computed(() => blocks.value.introProfile?.homeTitle ?? t('home.profile.title'))
</script>

<template>
  <section class="sec" aria-labelledby="home-profile">
    <div class="wrap">
      <div class="panel panel--light">
        <UiSectionTitle id="home-profile" :title="homeTitle" />
        <div class="cols">
          <div v-reveal class="about">
            <UiRichText :paragraphs="profile.short" />
            <UiButton :label="t('cta.fullProfile')" :to="localePath('profil')" variant="secondary" />
            <ul class="stats">
              <li v-for="(s, i) in hero.stats" :key="i">{{ s.before ? `${s.before} ` : '' }}<b>{{ s.strong }}</b>{{ s.after ? ` ${s.after}` : '' }}</li>
            </ul>
          </div>
          <SectionsCardStack class="cards" />
        </div>
        <ul v-reveal="'stagger'" class="levels">
          <li v-for="d in domains" :key="d.key">
            <strong>{{ d.name }}</strong>
            <UiLevelTag :level="d.level" />
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cols {
  display: grid;
  grid-template-columns: minmax(0, 1fr) min(330px, 27vw);
  gap: clamp(40px, 9vw, 150px);
  align-items: center;
  /* Room for the cards that stick out behind the first one */
  padding-right: 46px;
}

.about {
  display: grid;
  gap: 18px;
  justify-items: start;
  font-size: clamp(18px, 1.55vw, 22px);
  line-height: 1.5;
}

.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 6px 0 0;
  padding: 0;
  list-style: none;
}

.stats li {
  padding: 8px 15px;
  border: 1px solid var(--line);
  border-radius: var(--radius-full);
  font-size: 14px;
  line-height: 1.4;
}

.levels {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 24px 20px;
  margin: clamp(36px, 4.5vw, 64px) 0 0;
  padding: 0;
  list-style: none;
}

.levels li {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-top: 16px;
  border-top: 2px solid var(--ink);
}

.levels strong {
  font: 600 17px/1.25 var(--font-display);
}

@media (max-width: 899px) {
  .cols {
    grid-template-columns: minmax(0, 1fr);
    gap: 48px;
    padding: 0;
  }

  .cards {
    margin-right: 34px;
  }

  .levels {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }

  .levels li {
    flex-flow: row wrap;
    align-items: center;
    gap: 8px 12px;
    padding: 14px 0;
    border-top: 1px solid var(--line);
  }

  /* The name wraps; the level stays on one line, below the name when there is no room beside it. */
  .levels strong {
    flex: 1 1 104px;
    font-size: 16px;
  }
}

/* Five in a row do not fit yet: three then two, never one alone */
@media (min-width: 900px) and (max-width: 979px) {
  .levels {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* Tablet: the cards stay beside the text, at their own size */
@media (min-width: 700px) and (max-width: 899px) {
  .cols {
    grid-template-columns: minmax(0, 1fr) 260px;
    gap: 36px;
    padding-right: 34px;
  }

  .cards {
    margin-right: 0;
  }
}
</style>
