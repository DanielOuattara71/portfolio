import { timingSafeEqual } from 'node:crypto'

/** The API waits 5 s for the answer: past this delay, the renewals already asked for go on alone. */
const WAIT = 4_000

/**
 * Called by the API right after a publication so the change shows on the next
 * page view. Checked with a shared secret: runtimeConfig.revalidateToken
 * (NUXT_REVALIDATE_TOKEN) against x-revalidate-token.
 * On Vercel, asks for a new copy of every page (nuxt.config, routeRules); a page
 * that could not be renewed is, by the next visit after a minute.
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const expected = config.revalidateToken ?? ''
  const given = getHeader(event, 'x-revalidate-token') ?? ''
  const ok = expected.length > 0 && given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected))
  if (!ok) throw createError({ statusCode: 403, statusMessage: 'Forbidden' })

  const before = invalidatePublishedContent()
  if (!process.env.VERCEL) return { ok: true, pages: 0 }

  const now = await getPublishedContent()
  // The pages from before too: one that has been withdrawn or renamed must stop showing.
  const paths = new Set([now, before].flatMap((c) => (c ? mainPages(c) : [])).flatMap((p) => [`/fr${p.fr}`, `/en${p.en}`]))
  for (const r of now.redirects) if (r.type === 'project') paths.add(r.locale === 'fr' ? `/fr/projets/${r.from}` : `/en/projects/${r.from}`)

  const site = config.public.siteUrl.replace(/\/$/, '')
  const renewals = [...paths].map((path) => fetch(site + path, { headers: { 'x-prerender-revalidate': expected }, redirect: 'manual' }))
  await Promise.race([Promise.allSettled(renewals), new Promise((done) => setTimeout(done, WAIT))])
  return { ok: true, pages: paths.size }
})
