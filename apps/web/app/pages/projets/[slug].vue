<script setup lang="ts">
import { setHeader } from 'h3'
/**
 * Case study page (docs/07-contenus.md §4, 10-maquettes.md §3, prompt 15).
 * Everything comes from the admin; empty sections are hidden. The cover is the project's image or, without
 * one, its flow diagram; with an image, the diagram moves to the Architecture section.
 */
definePageMeta({ key: (route) => String(route.params.slug) })

const { t, locale } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const slug = computed(() => String(route.params.slug))

// Private preview: ?apercu={token} renders the working copy on its real page (banner, noindex, no cache).
const previewToken = typeof route.query.apercu === 'string' && route.query.apercu ? route.query.apercu : null
const previewPending = ref<string[]>([])
if (previewToken) {
  try {
    const base = useRuntimeConfig().public.apiBase.replace(/\/$/, '')
    const preview = await $fetch(`${base}/public/preview/${encodeURIComponent(previewToken)}`)
    useState('published-content').value = preview
    previewPending.value = (preview as unknown as { preview?: { pendingFields?: string[] } }).preview?.pendingFields ?? []
    const ev = useRequestEvent()
    if (ev) {
      setHeader(ev, 'Cache-Control', 'private, no-store')
      setHeader(ev, 'X-Robots-Tag', 'noindex, nofollow')
    }
  } catch {
    throw createError({ statusCode: 404, statusMessage: 'Preview not found', fatal: false })
  }
}
const isPreview = computed(() => !!previewToken)

const project = useProjectBySlug(slug)

if (!project.value) {
  const lc = locale.value === 'fr' ? 'fr' : 'en'
  const redir = usePublished().value.redirects?.find((x) => x.type === 'project' && x.locale === lc && x.from === slug.value && x.to)
  if (redir?.to) await navigateTo(localePath({ name: 'projets-slug', params: { slug: redir.to } }), { redirectCode: 301, replace: true })
  throw createError({ statusCode: 404, statusMessage: 'Record not found', fatal: false })
}

// One address per language: hreflang points to the translated slug, and the other language's slug
// (/en/projects/gestion-de-livraison) redirects to the right one instead of answering as a copy.
const slugs = useProjectAlternates().value
if (slugs) useSetI18nParams()({ fr: { slug: slugs.fr }, en: { slug: slugs.en } })
if (!previewToken && project.value.slug !== slug.value) {
  await navigateTo(localePath({ name: 'projets-slug', params: { slug: project.value.slug } }), { redirectCode: 301, replace: true })
}

const showPh = useShowPlaceholders()
const c = computed(() => project.value!.caseStudy)
const next = computed(() => project.value!.next)

/** Hand-drawn diagram, shown under Architecture when the image has taken its place at the top. */
const lc = useLocaleCode()
const flow = computed(() => (project.value!.cover ? drawnFlow(project.value!, lc.value) : null))

/** Technologies with their logo, plus the role written in the case study when there is one. */
const techs = computed(() => {
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()
  const roles = c.value.techRoles ?? []
  const known = project.value!.tech.map((tile) => ({ tile, role: roles.find((x) => same(x.tech, tile.name) || same(x.tech, tile.key))?.role ?? null }))
  const others = roles
    .filter((x) => !project.value!.tech.some((tile) => same(x.tech, tile.name) || same(x.tech, tile.key)))
    .map((x) => ({ tile: { key: x.tech, name: x.tech, path: null, bg: null, fg: null }, role: x.role }))
  return [...known, ...others]
})
const hasRoles = computed(() => techs.value.some((x) => x.role))

const results = computed(() => splitResults(c.value.results))

const gallery = computed(() => {
  const spans = gallerySpans(c.value.gallery.map((g) => g.tall))
  return c.value.gallery.map((g, i) => ({ ...g, alt: g.alt || `${t('case.galleryAlt')} ${i + 1}`, span: spans[i]! }))
})
const lightbox = ref<{ open: (i: number) => void } | null>(null)

/** Context badge, unless it repeats the project type ("ce site · en cours" twice). */
const contextLabel = computed(() => {
  const p = project.value!
  const label = p.context ? t(`ctx.${p.context}`) : null
  return label && !p.kind.toLowerCase().startsWith(label.toLowerCase()) ? label : null
})

const facts = computed(() =>
  [
    { label: t('fields.role'), value: project.value!.role },
    { label: t('fields.period'), value: project.value!.period },
    { label: t('fields.stack'), value: stackLine(project.value!.stack) },
  ].filter((f) => f.value),
)

type SectionKey = 'context' | 'problem' | 'goals' | 'solution' | 'architecture' | 'tech' | 'challenges' | 'results' | 'gallery'
const tocSections = computed(() => {
  const items: { id: SectionKey; label: string }[] = []
  const add = (id: SectionKey, ok: boolean) => {
    if (ok) items.push({ id, label: t(`case.${id}`) })
  }
  add('context', !!c.value.context)
  add('problem', !!c.value.problem)
  add('goals', !!c.value.goals?.length)
  add('solution', !!c.value.solution?.length)
  add('architecture', !!c.value.architectureNote || !!flow.value)
  add('tech', techs.value.length > 0)
  add('challenges', !!c.value.challenges?.length)
  add('results', results.value.others.length > 0)
  add('gallery', gallery.value.length > 0)
  return items
})

const activeId = ref<SectionKey | null>(tocSections.value[0]?.id ?? null)
const article = ref<HTMLElement | null>(null)
const progress = ref(0)

function updateProgress() {
  if (!import.meta.client || !article.value) return
  const rect = article.value.getBoundingClientRect()
  const total = rect.height - window.innerHeight
  progress.value = total > 0 ? Math.min(100, Math.max(0, Math.round((-rect.top / total) * 100))) : 0
}

let observer: IntersectionObserver | null = null
onMounted(() => {
  updateProgress()
  window.addEventListener('scroll', updateProgress, { passive: true })
  if (!article.value) return
  observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) activeId.value = e.target.id as SectionKey
    },
    { rootMargin: '-20% 0px -65% 0px', threshold: 0 },
  )
  article.value.querySelectorAll<HTMLElement>('[data-toc]').forEach((el) => observer?.observe(el))
})
onBeforeUnmount(() => {
  if (import.meta.client) window.removeEventListener('scroll', updateProgress)
  observer?.disconnect()
})

const config = useRuntimeConfig()
const siteUrl = config.public.siteUrl.replace(/\/$/, '')
const pubMedia = usePublished()
function seoImage(): string | null {
  const p = project.value
  // Image chosen for sharing, otherwise the cover of the project.
  const id = p?.seo?.imageId ?? p?.coverId
  const m = id ? pubMedia.value.media[id] : undefined
  if (!m || m.kind !== 'image' || !m.variants.length) return null
  const sorted = [...m.variants].sort((a, b) => a.width - b.width)
  return (sorted.find((v) => v.width >= 1200) ?? sorted.at(-1)!)?.url ?? null
}
usePageSeo({
  title: () => {
    const p = project.value
    if (!p) return ''
    const lc = locale.value === 'fr' ? 'fr' : 'en'
    return p.seo?.title?.[lc] ?? `${p.name} · ${t('pages.project.title')}`
  },
  description: () => {
    const p = project.value
    if (!p) return ''
    const lc = locale.value === 'fr' ? 'fr' : 'en'
    return p.seo?.description?.[lc] ?? p.summary ?? ''
  },
  robots: isPreview.value || project.value?.seo?.index === false ? 'noindex,nofollow' : undefined,
  image: () => seoImage(),
  jsonLd: () => {
    const p = project.value
    if (!p) return []
    const url = siteUrl + localePath({ name: 'projets-slug', params: { slug: p.slug } })
    return [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t('nav.home'), item: siteUrl + localePath('index') },
          { '@type': 'ListItem', position: 2, name: t('pages.projects.title'), item: siteUrl + localePath('projets') },
          { '@type': 'ListItem', position: 3, name: p.name, item: url },
        ],
      },
      {
        '@type': 'CreativeWork',
        name: p.name,
        description: p.summary,
        url,
        inLanguage: locale.value === 'fr' ? 'fr-FR' : 'en-US',
        ...(p.stack.length ? { keywords: p.stack.join(', ') } : {}),
        ...(p.period ? { dateCreated: p.period } : {}),
        ...(p.links?.length ? { sameAs: p.links.map((l) => l.href) } : {}),
        isPartOf: { '@id': `${siteUrl}/#website` },
      },
    ]
  },
})
</script>

<template>
  <div v-if="project" class="page">
    <div v-if="isPreview" class="wrap preview-banner" role="status">
      <b>Aperçu — non publié</b>
      <span v-if="previewPending.length" class="small">{{ previewPending.length }} champ(s) « à valider » restant(s) : {{ previewPending.join(', ') }}</span>
      <span v-else class="small">Copie de travail, non visible des visiteurs.</span>
    </div>
    <header class="wrap hero">
      <NuxtLink class="back" :to="localePath('projets')">← {{ t('cta.backProjects') }}</NuxtLink>
      <div class="head">
        <div>
          <div class="badges">
            <UiBadge variant="id">{{ project.id }}</UiBadge>
            <UiBadge>{{ project.kind }}</UiBadge>
            <UiBadge v-if="contextLabel">{{ contextLabel }}</UiBadge>
            <UiBadge v-if="project.solo">{{ t('projects.solo') }}</UiBadge>
          </div>
          <h1 class="name">{{ project.name }}</h1>
          <p class="tagline">{{ project.tagline }}</p>
        </div>
        <div v-if="facts.length || project.links.length || showPh" class="side">
          <UiRecordFields v-if="facts.length" :items="facts" />
          <!-- Every published project has at least one link (rule in @portfolio/shared/project). -->
          <div v-if="project.links.length" class="links">
            <UiButton
              v-for="(l, i) in project.links"
              :key="l.href"
              :label="t(`link.${l.kind}`)"
              :href="l.href"
              external
              icon="↗"
              :variant="i === 0 ? 'primary' : 'secondary'"
            />
          </div>
          <p v-else-if="showPh" class="links-ph">{{ t('ph.link') }}</p>
        </div>
      </div>
      <UiProjectCover class="cover" :project="project" tone="ink" sizes="92vw" eager />
      <dl v-if="results.figures.length" v-reveal="'stagger'" class="figures" :aria-label="t('case.figures')">
        <div v-for="(f, i) in results.figures" :key="i">
          <dt>{{ f.text }}</dt>
          <dd>{{ f.value }}</dd>
        </div>
      </dl>
    </header>

    <div class="wrap body" :class="{ alone: tocSections.length < 2 }">
      <aside v-if="tocSections.length > 1" class="toc" :aria-label="t('case.toc')">
        <p class="toc-title">{{ t('case.toc') }}</p>
        <ol>
          <li v-for="s in tocSections" :key="s.id">
            <a :href="`#${s.id}`" :aria-current="activeId === s.id ? 'location' : undefined">{{ s.label }}</a>
          </li>
        </ol>
      </aside>

      <article ref="article" class="content">
        <section v-if="c.context" id="context" data-toc>
          <h2>{{ t('case.context') }}</h2>
          <p>{{ c.context }}</p>
        </section>

        <section v-if="c.problem" id="problem" data-toc>
          <h2>{{ t('case.problem') }}</h2>
          <p>{{ c.problem }}</p>
        </section>

        <section v-if="c.goals?.length" id="goals" data-toc>
          <h2>{{ t('case.goals') }}</h2>
          <ol class="rows numbered">
            <li v-for="(g, i) in c.goals" :key="i" v-reveal>{{ g }}</li>
          </ol>
        </section>

        <section v-if="c.solution?.length" id="solution" data-toc>
          <h2>{{ t('case.solution') }}</h2>
          <p v-for="(p, i) in c.solution" :key="i">{{ p }}</p>
        </section>

        <section v-if="c.architectureNote || flow" id="architecture" data-toc>
          <h2>{{ t('case.architecture') }}</h2>
          <p v-if="c.architectureNote">{{ c.architectureNote }}</p>
          <div v-if="flow" class="diagram">
            <UiFlowDiagram :flow="flow" tone="ink" />
          </div>
        </section>

        <section v-if="techs.length" id="tech" data-toc>
          <h2>{{ t('case.tech') }}</h2>
          <ul class="techs" :class="{ roles: hasRoles }">
            <li v-for="x in techs" :key="x.tile.key" v-reveal>
              <UiTechIcon :tile="x.tile" />
              <strong>{{ x.tile.name }}</strong>
              <span v-if="x.role">{{ x.role }}</span>
            </li>
          </ul>
        </section>

        <section v-if="c.challenges?.length" id="challenges" data-toc>
          <h2>{{ t('case.challenges') }}</h2>
          <ul class="rows">
            <li v-for="(ch, i) in c.challenges" :key="i" v-reveal>{{ ch }}</li>
          </ul>
        </section>

        <section v-if="results.others.length" id="results" data-toc>
          <h2>{{ t('case.results') }}</h2>
          <ul class="rows">
            <li v-for="(r, i) in results.others" :key="i" v-reveal>{{ r }}</li>
          </ul>
        </section>

        <section v-if="gallery.length" id="gallery" data-toc>
          <h2>{{ t('case.gallery') }}</h2>
          <div class="gallery">
            <figure v-for="(g, i) in gallery" :key="i" v-reveal :class="`s${g.span}`">
              <button type="button" class="shot" :class="{ tall: g.tall }" :aria-label="t('case.zoom', { alt: g.alt })" @click="lightbox?.open(i)">
                <img :src="g.src" :srcset="g.srcset" :sizes="g.span === 12 && !g.tall ? '(max-width: 899px) 92vw, 900px' : '(max-width: 899px) 92vw, 600px'" :alt="g.alt" loading="lazy" decoding="async">
              </button>
              <figcaption v-if="g.caption">{{ g.caption }}</figcaption>
            </figure>
          </div>
        </section>
      </article>
    </div>

    <div v-if="next" class="wrap">
      <NuxtLink class="next is-inverse" :to="localePath({ name: 'projets-slug', params: { slug: next.slug } })">
        <span class="next-text">
          <span class="next-label">{{ t('case.next') }}</span>
          <span class="next-name">{{ next.name }}</span>
          <span class="next-tag">{{ next.tagline }}</span>
        </span>
        <UiProjectCover class="next-cover" :project="next" tone="sand" sizes="(max-width: 899px) 92vw, 44vw" />
      </NuxtLink>
    </div>

    <div class="progress" :class="{ idle: !progress }" :aria-label="t('case.readProgress')" role="img">
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle class="track" cx="18" cy="18" r="15.5" />
        <circle class="bar" cx="18" cy="18" r="15.5" :style="{ strokeDashoffset: `${97.4 - (97.4 * progress) / 100}` }" />
      </svg>
      <span>{{ progress }}%</span>
    </div>

    <UiLightbox v-if="gallery.length" ref="lightbox" :images="gallery" />
  </div>
</template>

<style scoped>
.page {
  position: relative;
  z-index: 2;
  padding-block: 32px 64px;
}

.preview-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  margin-bottom: 16px;
  padding: 12px 16px;
  border-radius: var(--radius-md);
  background: var(--surface-sunken);
  border: 1px dashed var(--line);
  color: var(--ink);
}

.back {
  display: inline-block;
  padding-block: 8px;
  font-size: 15px;
  color: var(--ink-muted);
  text-decoration: none;
}

.back:hover {
  color: var(--ink);
}

.head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(260px, 30%);
  align-items: end;
  gap: 20px 48px;
  margin: 6px 0 clamp(24px, 3vw, 40px);
}

.badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
}

.name {
  margin: 0;
  font: 800 clamp(44px, 8.4vw, 132px)/0.94 var(--font-display);
  letter-spacing: -0.05em;
  /* Room for the tail of a "g" on the last line, above the tagline */
  padding-bottom: 0.1em;
  overflow-wrap: break-word;
  text-wrap: balance;
}

.tagline {
  margin-top: 16px;
  max-width: 44ch;
  font-size: clamp(18px, 1.9vw, 26px);
  line-height: 1.35;
  text-wrap: balance;
  color: var(--ink-muted);
}

.side {
  display: grid;
  gap: 18px;
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.links-ph {
  justify-self: start;
  padding: 10px 16px;
  border: 1px dashed var(--line);
  border-radius: var(--radius-full);
  font-size: 14px;
  color: var(--ink-muted);
}

.cover {
  height: clamp(280px, 31vw, 460px);
  border-radius: var(--radius-2xl);
}

/* Shape of the image itself: shown whole, nothing cut. */
.cover.image {
  height: auto;
  aspect-ratio: var(--cover-ratio, 16 / 10);
}

.cover.tall {
  aspect-ratio: auto;
  height: clamp(420px, 46vw, 680px);
}

/* Key figures, right under the image. Flex, not a grid: a long one ("4.95 → 1.2 MB") takes the room it needs. */
.figures {
  display: flex;
  flex-wrap: wrap;
  gap: 24px clamp(20px, 3vw, 44px);
  margin: clamp(28px, 3.4vw, 48px) 0 0;
}

.figures div {
  flex: 1 1 150px;
  display: flex;
  flex-direction: column-reverse;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 14px;
  border-top: 2px solid var(--ink);
}

.figures dd {
  margin: 0;
  font: 800 clamp(36px, 3.4vw, 56px)/1 var(--font-display);
  letter-spacing: -0.045em;
  white-space: nowrap;
}

.figures dt {
  max-width: 30ch;
  font-size: 16px;
  line-height: 1.45;
  color: var(--ink-muted);
}

.body {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: clamp(32px, 6vw, 96px);
  align-items: start;
  margin-top: var(--space-section);
}

.body.alone {
  grid-template-columns: minmax(0, 1fr);
}

/* No table of contents: the technologies use the whole line. Texts keep their own width. */
.body.alone .content {
  max-width: none;
}

.toc {
  position: sticky;
  top: 100px;
  padding: 20px;
  border-radius: 20px;
  background: var(--surface-sunken);
}

.toc-title {
  padding: 0 14px 8px;
  font-size: 14px;
  color: var(--ink-muted);
}

.toc ol,
.rows,
.techs {
  margin: 0;
  padding: 0;
  list-style: none;
}

.toc a {
  display: block;
  padding: 9px 14px;
  border-radius: var(--radius-full);
  font-size: 15px;
  line-height: 1.4;
  text-decoration: none;
  transition: background var(--duration-fast), color var(--duration-fast);
}

.toc a:hover {
  background: var(--surface-raised);
}

.toc a[aria-current='location'] {
  background: var(--marker);
  color: var(--on-marker);
  font-weight: 500;
}

.content {
  display: grid;
  gap: clamp(44px, 5vw, 72px);
  min-width: 0;
  max-width: 900px;
}

.content section {
  min-width: 0;
  scroll-margin-top: 110px;
}

h2 {
  margin: 0 0 16px;
  font: 700 clamp(28px, 3.2vw, 46px)/1.08 var(--font-display);
  letter-spacing: -0.04em;
}

.content p,
.rows li {
  font-size: clamp(17px, 1.4vw, 20px);
  line-height: 1.6;
}

.content p {
  max-width: 62ch;
}

.content p + p {
  margin-top: 14px;
}

/* Goals (numbered), challenges and results (orange dot) */
.rows {
  counter-reset: row;
}

.rows li {
  display: grid;
  grid-template-columns: 30px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
  padding-block: 16px;
  border-top: 1px solid var(--line);
  counter-increment: row;
}

.rows li::before {
  content: '';
  width: 10px;
  height: 10px;
  margin: 0.55em 10px 0;
  border-radius: 50%;
  background: var(--marker);
}

.rows.numbered li::before {
  content: counter(row);
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  margin: 1px 0 0;
  background: var(--ink);
  color: var(--on-ink);
  font: 600 14px/1 var(--font-body);
}

.diagram {
  container: cover / inline-size;
  display: grid;
  place-items: center;
  min-height: clamp(220px, 24vw, 340px);
  border-radius: var(--radius-xl);
  background: var(--cover-ink);
}

p + .diagram {
  margin-top: 24px;
}

.techs {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0 24px;
}

.techs li {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-block: 14px;
  border-top: 1px solid var(--line);
}

.techs strong {
  font: 600 17px/1.3 var(--font-body);
}

.techs :deep(.ti) {
  --size: 40px;
}

.techs.roles {
  grid-template-columns: minmax(0, 1fr);
}

.techs.roles li {
  display: grid;
  grid-template-columns: 40px minmax(120px, 0.6fr) minmax(0, 1fr);
}

.techs li > span:last-child:not(.ti) {
  color: var(--ink-muted);
}

.gallery {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 12px;
}

figure {
  display: grid;
  grid-template-rows: 1fr auto;
  gap: 8px;
  min-width: 0;
  margin: 0;
}

.s4 { grid-column: span 4; }
.s6 { grid-column: span 6; }
.s8 { grid-column: span 8; }
.s12 { grid-column: span 12; }

.shot {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  padding: 0;
  border: 0;
  border-radius: 18px;
  overflow: hidden;
  background: var(--placeholder);
  cursor: zoom-in;
}

.shot::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 0 0 1px rgba(20, 19, 17, 0.12);
}

.shot:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}

.shot img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  transition: transform var(--duration-slow) var(--ease-out);
}

/* Phone captures: whole, on sand. Beside a screen they take its height. */
.shot.tall {
  background: var(--cover-sand);
}

@media (min-width: 900px) {
  .s4 .shot.tall { aspect-ratio: 3 / 4; }
  .s6 .shot.tall { aspect-ratio: 4 / 5; }

  .s8 + .s4 .shot.tall,
  .s4:has(+ .s8) .shot.tall {
    aspect-ratio: auto;
    height: 100%;
  }
}

.shot.tall img {
  inset: 14px;
  width: calc(100% - 28px);
  height: calc(100% - 28px);
  object-fit: contain;
}

@media (hover: hover) {
  .shot:hover img {
    transform: scale(1.02);
  }
}

figcaption {
  padding-inline: 4px;
  font-size: 14px;
  line-height: 1.45;
  color: var(--ink-muted);
}

.next {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 24px;
  align-items: center;
  margin-top: var(--space-section);
  padding: 20px;
  border-radius: var(--radius-2xl);
  color: var(--ink-inverse);
  text-decoration: none;
}

.next-text {
  display: grid;
  gap: 12px;
  padding: 20px clamp(16px, 2.6vw, 36px);
}

.next-label {
  font-size: 15px;
  color: var(--ink-inverse-muted);
}

.next-name {
  font: 700 clamp(32px, 5.2vw, 78px)/1 var(--font-display);
  letter-spacing: -0.045em;
  overflow-wrap: anywhere;
}

.next-tag {
  max-width: 44ch;
  color: var(--ink-inverse-muted);
}

.next-cover {
  height: clamp(240px, 21.5vw, 325px);
}

@media (hover: hover) {
  .next:hover .next-cover {
    --cover-zoom: 1.03;
  }
}

.progress {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 20;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  color: var(--ink);
  transition: opacity var(--duration-fast);
}

/* Nothing read yet: "0%" would only cover the page */
.progress.idle {
  opacity: 0;
}

.progress svg {
  position: absolute;
  inset: 0;
  transform: rotate(-90deg);
}

.progress circle {
  fill: var(--surface-raised);
  stroke-width: 2.5;
}

.track {
  stroke: var(--line);
}

.bar {
  stroke: var(--marker);
  stroke-dasharray: 97.4;
  transition: stroke-dashoffset 80ms linear;
}

.progress span {
  position: relative;
  font: 500 12px/1 var(--font-data);
}

@media (max-width: 899px) {
  .head {
    grid-template-columns: minmax(0, 1fr);
  }

  .cover,
  .next-cover {
    height: auto;
    min-height: 250px;
    border-radius: 24px;
  }

  .cover.image,
  .next-cover.image {
    min-height: 0;
    aspect-ratio: var(--cover-ratio, 16 / 10);
  }

  .cover.tall {
    height: 460px;
    aspect-ratio: auto;
  }

  .body {
    grid-template-columns: minmax(0, 1fr);
  }

  .toc {
    position: static;
  }

  .toc ol {
    display: flex;
    flex-wrap: wrap;
  }

  .techs.roles li {
    grid-template-columns: 40px minmax(0, 1fr);
    gap: 0 16px;
  }

  .techs.roles :deep(.ti) {
    grid-row: span 2;
  }

  .techs.roles li > strong:last-child {
    grid-row: span 2;
  }

  .gallery > figure {
    grid-column: span 12;
  }

  .shot.tall {
    aspect-ratio: 1;
  }

  .next {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
    padding: 12px;
    border-radius: 24px;
  }

  .next-text {
    padding: 14px 12px;
  }

  .next-cover {
    order: -1;
  }
}

@media (max-width: 559px) {
  /* It covered the text on phones; the scroll bar already gives the position there. */
  .progress {
    display: none;
  }
}
</style>
