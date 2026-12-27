/** French punctuation stays with the word before it: "question ?" must never start a line with "?". */
const spaces = (text: string) => text.replace(/ (?=[?!:;»])/g, '\u00a0').replace(/« /g, '«\u00a0')

/** Applies it to every French text of the published content (objects shaped { fr, en }). */
export function frenchSpaces<T>(value: T, french = false): T {
  if (typeof value === 'string') return (french ? spaces(value) : value) as T
  if (Array.isArray(value)) return value.map((v) => frenchSpaces(v, french)) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, frenchSpaces(v, french || k === 'fr')])) as T
  }
  return value
}
