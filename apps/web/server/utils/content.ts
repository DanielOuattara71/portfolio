import type { PublishedContent } from '@portfolio/shared/content'

/**
 * Published content from the API, kept a few seconds on this server: one call feeds
 * the pages rendered together, and the sitemap. It must stay short, because a page
 * rendered on Vercel is kept as a ready copy (nuxt.config, routeRules): old content
 * here would be old content there. When the API cannot be reached, the last known
 * copy is served.
 */
const KEEP = 5_000
let cache: { data: PublishedContent; at: number } | null = null
let inflight: Promise<PublishedContent> | null = null

export async function getPublishedContent(): Promise<PublishedContent> {
  if (cache && Date.now() - cache.at < KEEP) return cache.data
  if (inflight) return inflight
  inflight = (async () => {
    try {
      const base = useRuntimeConfig().public.apiBase.replace(/\/$/, '')
      const fresh = frenchSpaces(await $fetch<PublishedContent>(`${base}/public/content`, {
        // The API's own shared cache may answer with a copy from before the publication: a new address skips it.
        query: { t: Math.floor(Date.now() / KEEP) },
        timeout: 8000,
        retry: 1,
      }))
      cache = { data: fresh, at: Date.now() }
      return fresh
    } catch (e) {
      // Stale is better than nothing: visitors keep seeing the last published copy.
      if (cache) return cache.data
      throw e
    } finally {
      inflight = null
    }
  })()
  return inflight
}

/** Called by the admin revalidate endpoint after a publication. Returns what was published before, if known. */
export function invalidatePublishedContent() {
  const before = cache?.data ?? null
  cache = null
  return before
}
