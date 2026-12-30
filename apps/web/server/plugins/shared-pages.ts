/**
 * A ready copy (nuxt.config, routeRules) goes to every visitor: it must not carry a cookie, and Vercel may
 * refuse to keep an answer that sets one. The language is remembered by the browser, once the page is there.
 */
export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('render:response', (_response, { event }) => {
    if (getRouteRules(event).isr) removeResponseHeader(event, 'set-cookie')
  })
})
