<script setup lang="ts">
import { withBase } from 'vitepress'
import { useBlogCategories } from '../composables/useBlogCategories'

const { recentPosts, formatDate } = useBlogCategories()
</script>

<template>
  <div id="recent-posts" class="blog-home">
    <section>
      <h2>近期更新</h2>
      <ol class="recent-list">
        <li v-for="post in recentPosts" :key="post.url">
          <a :href="withBase(post.url)">{{ post.title }}</a>
          <time v-if="post.date">{{ formatDate(post.date) }}</time>
        </li>
      </ol>
    </section>
  </div>
</template>

<style scoped>
.blog-home { display: grid; gap: 48px; margin-top: 48px; }
.blog-home h2 { margin-bottom: 20px; }
time { color: var(--vp-c-text-2); font-size: 14px; }
.recent-list { padding: 0; list-style: none; }
.recent-list li { display: flex; justify-content: space-between; gap: 20px; padding: 12px 0; border-bottom: 1px solid var(--vp-c-divider); }
.recent-list a { color: var(--vp-c-text-1); font-weight: 500; }
@media (max-width: 640px) { .recent-list li { flex-direction: column; gap: 4px; } }
</style>
