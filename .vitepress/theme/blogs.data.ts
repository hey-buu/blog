import { createContentLoader } from 'vitepress'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { parse } from 'yaml'
import { resolveLocaleRoute } from './utils/localeRoutes'

type BlogLocale = string

interface BlogPost {
  url: string
  title: string
  description: string
  date: string | null
  cover: string | null
}

interface CategoryMetadata {
  title?: string
  description?: string
}

interface BlogCategory {
  slug: string
  title: string
  description: string
  posts: BlogPost[]
}

const contentLoader = createContentLoader('**/*.md')

function getConfiguredLocaleKeys(): string[] {
  const vitePressConfig = (globalThis as typeof globalThis & {
    VITEPRESS_CONFIG?: {
      site?: { locales?: Record<string, unknown> }
    }
  }).VITEPRESS_CONFIG

  return Object.keys(vitePressConfig?.site?.locales ?? { root: {} })
}

function getDateTimestamp(date: string | null): number {
  const timestamp = date ? Date.parse(date) : 0
  return Number.isFinite(timestamp) ? timestamp : 0
}

async function getCategoryMetadata(
  category: string,
  locale: BlogLocale
): Promise<CategoryMetadata> {
  const localeDirectory = locale === 'root' ? [] : [locale]
  const filePath = resolve(
    process.cwd(),
    'docs',
    ...localeDirectory,
    category,
    '_category.yml'
  )

  try {
    const content: unknown = parse(await readFile(filePath, 'utf-8'))

    if (typeof content !== 'object' || content === null || Array.isArray(content)) {
      return {}
    }

    const metadata = content as Record<string, unknown>

    return {
      title: typeof metadata.title === 'string' ? metadata.title : undefined,
      description:
        typeof metadata.description === 'string'
          ? metadata.description
          : undefined
    }
  } catch {
    return {}
  }
}

function toStringOr(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback
}

function toDateString(value: unknown): string | null {
  if (value == null || value === '') return null
  if (value instanceof Date) return value.toISOString()
  return String(value)
}

interface BlogRoute {
  locale: BlogLocale
  category: string
}

function parseBlogRoute(url: string, localeKeys: string[]): BlogRoute | null {
  const route = resolveLocaleRoute(url, localeKeys)
  const routePath = route.relativePath
    .replace(/\.html$/, '')
    .replace(/\/$/, '')
  const segments = routePath.split('/').filter(Boolean)

  // Blog posts have both a category and a post path. This excludes locale
  // homepages and pages such as /about and /en/about.
  if (segments.length < 2) return null

  return {
    locale: route.localeKey,
    category: segments[0]
  }
}

export default {
  async load(): Promise<Record<string, BlogCategory[]>> {
    const pages = await contentLoader.load()
    const localeKeys = getConfiguredLocaleKeys()
    const postsByLocale = Object.fromEntries(
      localeKeys.map(locale => [locale, new Map<string, BlogPost[]>()])
    ) as Record<BlogLocale, Map<string, BlogPost[]>>

    for (const page of pages) {
      const route = parseBlogRoute(page.url, localeKeys)
      if (!route || page.frontmatter.draft === true) continue

      const postsByCategory = postsByLocale[route.locale]
      const posts = postsByCategory.get(route.category) ?? []

      posts.push({
        url: page.url,
        title: toStringOr(page.frontmatter.title, 'Untitled'),
        description: toStringOr(page.frontmatter.description, ''),
        date: toDateString(page.frontmatter.date),
        cover: toStringOr(page.frontmatter.cover, '') || null
      })

      postsByCategory.set(route.category, posts)
    }

    const categoriesByLocale = Object.fromEntries(
      localeKeys.map(locale => [locale, []])
    ) as Record<BlogLocale, BlogCategory[]>

    for (const locale of localeKeys) {
      categoriesByLocale[locale] = await loadCategories(
        postsByLocale[locale],
        locale
      )
    }

    return categoriesByLocale
  }
}

async function loadCategories(
  postsByCategory: Map<string, BlogPost[]>,
  locale: BlogLocale
): Promise<BlogCategory[]> {
  return Promise.all(
    [...postsByCategory.entries()].map(async ([slug, posts]) => {
      posts.sort(
        (a, b) => getDateTimestamp(b.date) - getDateTimestamp(a.date)
      )

      const metadata = await getCategoryMetadata(slug, locale)

      return {
        slug,
        title: metadata.title ?? slug,
        description: metadata.description ?? '',
        posts
      }
    })
  )
}
