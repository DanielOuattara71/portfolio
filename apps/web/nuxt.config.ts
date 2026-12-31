// Public site configuration. Decisions: docs/06-architecture.md (URLs, i18n) and docs/11-architecture-technique.md.
export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: false },

  modules: ['@nuxtjs/i18n', '@nuxt/fonts', '@sentry/nuxt'],

  css: ['@portfolio/design-tokens/tokens.css', 'lenis/dist/lenis.css', '~/assets/styles/theme.css', '~/assets/styles/base.css'],

  runtimeConfig: {
    // Shared secret with the API for on-demand refresh after a publication (NUXT_REVALIDATE_TOKEN).
    revalidateToken: '',
    public: {
      siteUrl: 'http://localhost:3000',
      apiBase: 'http://localhost:8787',
      // Public Sentry DSN (NUXT_PUBLIC_SENTRY_DSN). Empty in dev: Sentry stays silent.
      sentryDsn: '',
      // Shows "to provide" placeholders and unconfirmed draft copy (review mode). Off in production;
      // set NUXT_PUBLIC_SHOW_PLACEHOLDERS=true locally to review what still needs content.
      showPlaceholders: false,
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
      // theme-color follows the theme: see ThemeToggle.vue.
      script: [
        {
          // Before first paint: saved theme, and motion flags (no flash of content that is about to animate).
          // data-motion="pending" hides [data-reveal] until JS animates it (CSS safety reveal after 3 s).
          // Will get a CSP hash.
          key: 'boot',
          tagPosition: 'head',
          innerHTML:
            "(function(d){try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')d.dataset.theme=t}catch(e){}try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.dataset.motion='pending'}catch(e){}})(document.documentElement)",
        },
      ],
    },
  },

  // Self-hosted at build time: no request to Google from visitors' browsers.
  fonts: {
    // Italic is loaded for accent words (.acc): no synthetic slanting. Browsers only fetch the faces actually used.
    // Preloaded: the three faces at the top of every page (text, buttons, titles), so the page does not move when they arrive.
    families: [{ name: 'Poppins', provider: 'google', weights: [300, 400, 500, 600, 700, 800], styles: ['normal', 'italic'], preload: { weights: [400, 600, 800], styles: ['normal'], subsets: ['latin'] } }],
  },

  i18n: {
    baseUrl: process.env.NUXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
    strategy: 'prefix',
    defaultLocale: 'en',
    locales: [
      { code: 'fr', language: 'fr-FR', name: 'Français', file: 'fr.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'lang',
      redirectOn: 'root',
      fallbackLocale: 'en',
    },
    customRoutes: 'config',
    pages: {
      'projets/index': { fr: '/projets', en: '/projects' },
      'projets/[slug]': { fr: '/projets/[slug]', en: '/projects/[slug]' },
      profil: { fr: '/profil', en: '/profile' },
      expertise: { fr: '/expertise', en: '/expertise' },
      contact: { fr: '/contact', en: '/contact' },
      'mentions-legales': { fr: '/mentions-legales', en: '/legal-notice' },
      confidentialite: { fr: '/confidentialite', en: '/privacy' },
    },
  },

  // Production security headers (step 20). The CSP starts in report-only Vercel-side when required;
  // the static headers below never carry a secret and stay identical in dev/prod.
  // Pages carry their own content: no second file to fetch, and to keep in step, for each ready copy.
  experimental: { payloadExtraction: false },

  routeRules: {
    // On Vercel, a ready copy of each page is served at once, even after days without a visit, and renewed
    // behind the scenes when it is over a minute old. A publication renews them all (server/api/_revalidate).
    // '/fr/**' leaves '/fr' out on Vercel. No query makes a copy of its own: see nitro.vercel for those that matter.
    ...Object.fromEntries(['/fr', '/fr/**', '/en', '/en/**'].map((path) => [path, { isr: { expiration: 60, allowQuery: [] } }])),
    '/fr/cv': { isr: false },
    '/en/cv': { isr: false },
    '/**': {
      headers: {
        'X-Frame-Options': 'DENY',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      },
    },
  },

  // Pre-compressed static files (gzip + brotli). Vercel's CDN compresses on its own; this covers any
  // other Node host and keeps local Lighthouse runs realistic.
  nitro: {
    compressPublicAssets: { gzip: true, brotli: true },
    vercel: {
      config: {
        // Lets _revalidate renew the ready copies. Read at build time, same value as at run time.
        bypassToken: process.env.NUXT_REVALIDATE_TOKEN,
        // Never from a ready copy: private previews, and pages that open with a search or a form filled in.
        routes: ['apercu', 'q', 'profile', 'types'].map((key) => ({ src: '/(?:fr|en)(?:/.*)?', has: [{ type: 'query', key }], dest: '/__fallback' })),
      },
    },
  },

  typescript: {
    strict: true,
  },
})
