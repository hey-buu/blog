import { defineConfig } from 'vitepress'
import { readdir, readFile } from 'node:fs/promises'
import { resolve, relative, sep } from 'node:path'
import { parse } from 'yaml'

const docsDir = resolve(process.cwd(), 'docs')

async function listMarkdownFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(entries.map(async entry => {
    const path = resolve(directory, entry.name)
    if (entry.isDirectory()) return listMarkdownFiles(path)
    return entry.isFile() && entry.name.endsWith('.md') ? [path] : []
  }))
  return nested.flat()
}

function dateValue(value) {
  if (!value) return 0
  const parsed = Date.parse(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function formatDate(value) {
  if (!value) return null
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return null
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kuala_Lumpur', month: 'short', day: 'numeric',
    year: 'numeric', weekday: 'short'
  }).formatToParts(parsed)
  const get = type => parts.find(part => part.type === type)?.value ?? ''
  return {
    year: get('year'),
    label: `${get('month')} ${get('day')}, ${get('weekday')}`
  }
}

async function loadCategories() {
  const entries = await readdir(docsDir, { withFileTypes: true })
  const categories = []
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name === 'general') continue
    const directory = resolve(docsDir, entry.name)
    let metadata
    try {
      metadata = parse(await readFile(resolve(directory, '_category.yml'), 'utf8'))
    } catch {
      continue
    }
    if (typeof metadata !== 'object' || metadata === null || Array.isArray(metadata)) continue

    const posts = []
    for (const file of await listMarkdownFiles(directory)) {
      const path = relative(docsDir, file).split(sep).join('/')
      const segments = path.replace(/\.md$/, '').split('/')
      if (segments.at(-1) === 'index') continue
      const source = await readFile(file, 'utf8')
      const frontmatter = parse(source.match(/^---\s*\n([\s\S]*?)\n---/)?.[1] ?? '') ?? {}
      if (frontmatter.draft === true) continue
      const timestamp = dateValue(frontmatter.date)
      posts.push({
        title: typeof frontmatter.title === 'string' ? frontmatter.title : segments.at(-1),
        link: `/${path.replace(/\.md$/, '')}`,
        date: frontmatter.date,
        timestamp
      })
    }
    const visiblePosts = posts.filter(post => post.timestamp <= Date.now())
    visiblePosts.sort((a, b) => b.timestamp - a.timestamp)
    posts.splice(0, posts.length, ...visiblePosts)
    if (!posts.length) continue
    categories.push({
      slug: entry.name,
      title: typeof metadata.title === 'string' ? metadata.title : entry.name,
      description: typeof metadata.description === 'string' ? metadata.description : '',
      icon: metadata.icon,
      posts
    })
  }
  return categories.sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'))
}

const categories = await loadCategories()
const sidebars = Object.fromEntries(categories.map(category => {
  const groups = new Map()
  for (const post of category.posts) {
    const date = formatDate(post.date)
    const year = date?.year ?? '未注明日期'
    const items = groups.get(year) ?? []
    items.push({
      text: date?.label ?? post.title,
      link: post.link
    })
    groups.set(year, items)
  }
  return [`/${category.slug}/`, [...groups.entries()].map(([year, items]) => ({
    text: year,
    items
  }))]
}))
const blogNav = categories.length > 1
  ? {
      text: '人生篇章',
      items: categories.map(category => ({ text: category.title, link: category.posts[0].link }))
    }
  : categories.length === 1
    ? { text: categories[0].title, link: categories[0].posts[0].link }
    : null

export default defineConfig({
  srcDir: 'docs',
  lang: 'zh-CN',
  base: '/blog/',
  title: 'Buu Journey',
  description: '一个普通人重新认识这个世界的记录。',
  cleanUrls: true,
  transformPageData(pageData) {
    if (pageData.relativePath !== 'index.md') return
    pageData.frontmatter.features = categories.map(category => ({
      title: category.title,
      details: category.description,
      link: category.posts[0].link,
      linkText: '阅读最新文章',
      ...(category.icon ? { icon: category.icon } : {})
    }))
  },
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      ...(blogNav ? [blogNav] : []),
      { text: '关于 Buu', link: '/about/' }
    ],
    sidebar: sidebars,
    docFooter: { prev: '上一篇', next: '下一篇' },
    outlineTitle: '本页目录',
    returnToTopLabel: '返回顶部',
    sidebarMenuLabel: '文章目录',
    darkModeSwitchLabel: '切换深色模式',
    socialLinks: [{ icon: 'github', link: 'https://github.com/hey-buu/blog' }],
    search: { provider: 'local' }
  }
})
