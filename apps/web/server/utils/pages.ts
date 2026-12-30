import type { PublishedContent } from '@portfolio/shared/content'

/** FR path → EN path of every public page. Mirrors the translated routes in nuxt.config (i18n.pages). */
export function mainPages({ projects }: PublishedContent): { fr: string; en: string; indexed: boolean }[] {
  return [
    { fr: '', en: '', indexed: true },
    { fr: '/projets', en: '/projects', indexed: true },
    { fr: '/profil', en: '/profile', indexed: true },
    { fr: '/expertise', en: '/expertise', indexed: true },
    { fr: '/contact', en: '/contact', indexed: true },
    { fr: '/mentions-legales', en: '/legal-notice', indexed: false },
    { fr: '/confidentialite', en: '/privacy', indexed: false },
    // Projects marked "do not index" (seo.index false) stay out of the sitemap.
    ...projects.map((p) => ({ fr: `/projets/${p.doc.slug.fr}`, en: `/projects/${p.doc.slug.en}`, indexed: p.doc.seo?.index !== false })),
  ]
}
