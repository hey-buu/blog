import { computed } from 'vue'
import { useData } from 'vitepress'
import { data as categories } from '../blogs.data'
import { resolveLocaleRoute } from '../utils/localeRoutes'

interface LocaleMessages {
  title: string
  description: string
  postCount: (count: number) => string
  readMore: string
}

const localeMessages: Record<'zh-CN' | 'en-US', LocaleMessages> = {
  'zh-CN': {
    title: '精彩内容即将到来',
    description: 'Buu 正在探索这个世界，新的故事正在准备中。',
    postCount: count => `${count} 篇文章`,
    readMore: '阅读文章 →'
  },
  'en-US': {
    title: 'Coming Soon',
    description: 'Buu is exploring the world. New stories are on their way.',
    postCount: count => `${count} posts`,
    readMore: 'Read more →'
  }
}

const dateFormatters = {
  date: new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kuala_Lumpur',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }),
  weekday: new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kuala_Lumpur',
    weekday: 'short'
  })
}

export function useBlogCategories() {
  const { page, frontmatter, site } = useData()
  const localeKeys = computed(() => Object.keys(site.value.locales ?? { root: {} }))
  const localeRoute = computed(() =>
    resolveLocaleRoute(page.value.relativePath, localeKeys.value)
  )

  const isHomePage = computed(() => frontmatter.value.layout === 'home')

  const messages = computed(() => {
    const localeLang = site.value.locales?.[localeRoute.value.localeKey]?.lang
    return localeMessages[localeLang as keyof typeof localeMessages]
      ?? localeMessages['en-US']
  })

  const sortedCategories = computed(() => {
    const localeCategories = categories[localeRoute.value.localeKey] ?? []

    return [...localeCategories].sort((a, b) =>
      a.title.localeCompare(b.title)
    )
  })

  function formatDate(date: string | null) {
    if (!date) return ''

    const parsed = new Date(date)

    if (Number.isNaN(parsed.getTime())) {
      return date.split('T')[0]
    }

    return `${dateFormatters.date.format(parsed)}, ${dateFormatters.weekday.format(parsed)}`
  }

  return { isHomePage, messages, sortedCategories, formatDate }
}
