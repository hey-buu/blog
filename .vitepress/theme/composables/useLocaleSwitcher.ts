import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { resolveLocaleRoute } from '../utils/localeRoutes'

interface LocaleOption {
  key: string
  label: string
  lang: string
}

const fallbackLocale: LocaleOption = {
  key: 'root',
  label: '简体中文',
  lang: 'zh-CN'
}

export function useLocaleSwitcher() {
  const { site, page } = useData()

  const locales = computed(() => {
    const configuredLocales: LocaleOption[] = Object.entries(
      site.value.locales ?? {}
    )
      .map(([key, locale]) => ({
        key,
        label: locale.label ?? (key === 'root' ? '简体中文' : locale.lang ?? key),
        lang: locale.lang ?? (key === 'root' ? 'zh-CN' : key)
      }))

    return configuredLocales.length > 0
      ? configuredLocales
      : [fallbackLocale]
  })

  const defaultLocale = computed(() => {
    return locales.value.find(locale => locale.lang === 'zh-CN')
      ?? fallbackLocale
  })

  const currentLocale = computed(() => {
    const localeKeys = locales.value.map(locale => locale.key)
    const pageLocale = resolveLocaleRoute(
      page.value.relativePath,
      localeKeys
    ).localeKey

    return locales.value.some(locale => locale.key === pageLocale)
      ? pageLocale
      : defaultLocale.value.key
  })

  const currentLocaleLabel = computed(() => {
    return locales.value.find(
      locale => locale.key === currentLocale.value
    )?.label ?? fallbackLocale.label
  })

  function getLocalePath(targetLocale: string) {
    const resolvedTargetLocale = locales.value.some(
      locale => locale.key === targetLocale
    )
      ? targetLocale
      : defaultLocale.value.key

    const localeKeys = locales.value.map(locale => locale.key)
    let relativePath = resolveLocaleRoute(
      page.value.relativePath,
      localeKeys
    ).relativePath

    if (resolvedTargetLocale !== 'root') {
      relativePath = `${resolvedTargetLocale}/${relativePath}`
    }

    const targetPath = relativePath
      .replace(/\.md$/, '')
      .replace(/(?:^|\/)index$/, '')

    return withBase(targetPath ? `/${targetPath}/` : '/')
  }

  return { locales, currentLocale, currentLocaleLabel, getLocalePath }
}
