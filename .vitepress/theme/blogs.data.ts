import { createContentLoader } from 'vitepress'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { parse } from 'yaml'

export interface BlogPost {
  url: string
  title: string
  description: string
  date: string | null
  cover: string | null
}

export interface BlogCategory {
  slug: string
  title: string
  description: string
  posts: BlogPost[]
}

const contentLoader = createContentLoader('**/*.md', {
  async transform(pages) {
    const groups = new Map<string, BlogPost[]>()
    for (const page of pages) {
      const path = page.url.replace(/\.html$/, '').replace(/\/$/, '')
      const segments = path.split('/').filter(Boolean)
      if (segments.length < 2 || segments[0] === 'general' || segments.at(-1) === 'index') continue
      if (page.frontmatter.draft === true) continue
      const posts = groups.get(segments[0]) ?? []
      posts.push({
        url: page.url,
        title: typeof page.frontmatter.title === 'string' ? page.frontmatter.title : '未命名文章',
        description: typeof page.frontmatter.description === 'string' ? page.frontmatter.description : '',
        date: page.frontmatter.date ? String(page.frontmatter.date) : null,
        cover: typeof page.frontmatter.cover === 'string' ? page.frontmatter.cover : null
      })
      groups.set(segments[0], posts)
    }

    return Promise.all([...groups.entries()].map(async ([slug, posts]) => {
      posts.sort((a, b) => timestamp(b.date) - timestamp(a.date))
      const metadata = await readCategoryMetadata(slug)
      if (!metadata) return null
      return { slug, title: metadata.title ?? slug, description: metadata.description ?? '', posts }
    })).then(categories => categories
      .filter((category): category is BlogCategory => category !== null)
      .sort((a, b) => a.title.localeCompare(b.title, 'zh-CN')))
  }
})

function timestamp(date: string | null) {
  const value = date ? Date.parse(date) : 0
  return Number.isFinite(value) ? value : 0
}

async function readCategoryMetadata(slug: string): Promise<{ title?: string; description?: string } | null> {
  try {
    const value = parse(await readFile(resolve(process.cwd(), 'docs', slug, '_category.yml'), 'utf8'))
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
    return {
      title: typeof value.title === 'string' ? value.title : undefined,
      description: typeof value.description === 'string' ? value.description : undefined
    }
  } catch {
    return null
  }
}

export default contentLoader
