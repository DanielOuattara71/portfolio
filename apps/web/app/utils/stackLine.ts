/** "Flutter · Node.js · Cloudflare R2" on record cards. A name of several words is never split between two lines. */
export function stackLine(stack: string[]): string | null {
  return stack.length ? stack.map((s) => s.replace(/ /g, '\u00a0')).join(' · ') : null
}
