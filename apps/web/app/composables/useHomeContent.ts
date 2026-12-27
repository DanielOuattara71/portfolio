/** Home hero, from the published content (admin: Texts > Hero). */
export function useHomeContent() {
  const content = usePublished()
  const lc = useLocaleCode()
  return computed(() => content.value.blocks.hero![lc.value])
}
