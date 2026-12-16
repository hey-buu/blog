import { defineConfig } from 'vitepress'
import { fileURLToPath, URL } from 'node:url'

const translationsComponent = fileURLToPath(
  new URL('./theme/components/VPNavBarTranslations.vue', import.meta.url)
)

export default defineConfig({
  vite: {
    plugins: [
      {
        name: 'custom-vitepress-translations',
        enforce: 'pre',

        resolveId(source, importer) {
          const normalizedImporter = importer
            ?.split('?')[0]
            .replace(/\\/g, '/')

          if (
            source === './VPNavBarTranslations.vue' &&
            normalizedImporter?.endsWith(
              '/theme-default/components/VPNavBar.vue'
            )
          ) {
            return translationsComponent
          }
        }
      }
    ]
  },

  srcDir: 'docs',
  lang: 'zh-CN',

  base: '/blog/',

  title: 'Buu Journey',

  description: '一个普通人重新认识这个世界的记录。',

  cleanUrls: true,

  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/',
      title: 'Buu Journey',

      themeConfig: {
        nav: [
          { text: '首页', link: '/' },
          { text: '博客', link: '/#blog-categories' },
          { text: '关于 Buu', link: '/about/' }
        ]
      }
    },

    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      title: 'Buu Journey',

      themeConfig: {
        nav: [
          { text: 'Home', link: '/en/' },
          { text: 'Blog', link: '/en/#blog-categories' },
          { text: 'About Buu', link: '/en/about/' }
        ]
      }
    }
  },

  themeConfig: {
    socialLinks: [
      {
        icon: 'github',
        link: 'https://github.com/hey-buu/blog'
      }
    ],

    search: {
      provider: 'local'
    }
  }
})
