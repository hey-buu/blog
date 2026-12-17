import DefaultTheme from 'vitepress/theme'

import BlogCategories from './components/BlogCategories.vue'

export default {
  extends: DefaultTheme,

  enhanceApp({ app }) {
    app.component('BlogCategories', BlogCategories)
  }
}
