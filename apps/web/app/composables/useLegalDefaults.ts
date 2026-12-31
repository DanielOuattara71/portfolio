const PAGES = {
  legal: ['publisher', 'host', 'rights', 'credits'],
  privacy: ['data', 'use', 'where', 'keep', 'cookies', 'yours'],
} as const

/**
 * Text of the legal pages until one is published in the admin (Texts > Legal, Privacy).
 * Facts only, checked in the code: apps/api/src/routes/contact.ts for the data, no third-party script,
 * one "lang" cookie. Update it when a statistics tool, error tracking or an automatic purge is switched on.
 */
export function useLegalDefaults(page: keyof typeof PAGES) {
  const { t } = useI18n()
  const display = useDisplayName()
  const site = useSite()
  /** Real name when the admin has it, with the brand it goes by. */
  const name = computed(() => (site.name ? `${site.name} (${display.value.text})` : display.value.text))
  return computed(() =>
    PAGES[page].flatMap((key) => [
      { kind: 'h2', text: t(`legalDefaults.${page}.${key}.title`) },
      { kind: 'p', text: t(`legalDefaults.${page}.${key}.text`, { name: name.value }) },
    ]),
  )
}
