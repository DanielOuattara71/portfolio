/**
 * True on the first load for an element the visitor can already see: the server sent it, so it is on
 * screen before the scripts run. Hiding it to play an entrance would make it blink.
 */
export function seenAtLoad(el: Element): boolean {
  return !!useNuxtApp().isHydrating && el.getBoundingClientRect().top < window.innerHeight
}
