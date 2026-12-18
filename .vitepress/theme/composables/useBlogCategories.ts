import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useData } from 'vitepress'
import { data as categories } from '../blogs.data'

export function useBlogCategories() {
  const { page, frontmatter } = useData()
  const sortedCategories = computed(() => categories)
  const now = ref(Date.now())
  let timer: number | undefined
  onMounted(() => { timer = window.setInterval(() => { now.value = Date.now() }, 1000) })
  onUnmounted(() => { if (timer !== undefined) window.clearInterval(timer) })
  const allPosts = computed(() => categories.flatMap(category => category.posts)
    .filter(post => dateValue(post.date) <= now.value)
    .sort((a, b) => dateValue(b.date) - dateValue(a.date)))
  const recentCount = computed(() => {
    const count = Number(frontmatter.value.recentPostCount ?? 3)
    return Number.isFinite(count) && count >= 0 ? Math.floor(count) : 3
  })
  const recentPosts = computed(() => allPosts.value.slice(0, recentCount.value))
  const currentCategory = computed(() => {
    const segments = page.value.relativePath.replace(/\\/g, '/').split('/').filter(Boolean)
    return categories.find(category => category.slug === segments[0]) ?? null
  })

  function formatDate(date: string | null) {
    if (!date) return ''
    const parsed = new Date(date)
    if (Number.isNaN(parsed.getTime())) return date.split('T')[0]
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kuala_Lumpur',
      month: 'short', day: 'numeric', year: 'numeric', weekday: 'short'
    }).formatToParts(parsed)
    const value = (type: string) => parts.find(part => part.type === type)?.value ?? ''
    return `${value('month')} ${value('day')}, ${value('year')}, ${value('weekday')}`
  }

  return { sortedCategories, allPosts, recentPosts, recentCount, currentCategory, formatDate }
}

function dateValue(date: string | null) {
  const value = date ? Date.parse(date) : 0
  return Number.isFinite(value) ? value : 0
}
