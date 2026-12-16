<script setup lang="ts">
import { withBase } from 'vitepress'
import { useBlogCategories } from '../composables/useBlogCategories'

const { isHomePage, messages, sortedCategories, formatDate } = useBlogCategories()
</script>

<template>
  <div
    v-if="isHomePage"
    id="blog-categories"
    class="blog-categories"
  >
    <div
      v-if="sortedCategories.length === 0"
      class="coming-soon"
    >
      <span class="coming-soon-label">
        COMING SOON
      </span>

      <h2>{{ messages.title }}</h2>
      <p>{{ messages.description }}</p>
    </div>

    <section
      v-for="category in sortedCategories"
      :key="category.slug"
      class="category-section"
    >
      <header class="category-header">
        <div>
          <h2>{{ category.title }}</h2>
          <p v-if="category.description">
            {{ category.description }}
          </p>
        </div>

        <span class="post-count">
          {{ messages.postCount(category.posts.length) }}
        </span>
      </header>

      <div class="post-grid">
        <article
          v-for="post in category.posts"
          :key="post.url"
          class="post-card"
        >
          <a
            :href="withBase(post.url)"
            class="post-link"
          >
            <img
              v-if="post.cover"
              :src="withBase(post.cover)"
              :alt="post.title"
              class="post-cover"
              loading="lazy"
            />

            <div class="post-content">
              <time
                v-if="post.date"
                :datetime="post.date.split('T')[0]"
              >
                {{ formatDate(post.date) }}
              </time>
              <h3>{{ post.title }}</h3>
              <p v-if="post.description">
                {{ post.description }}
              </p>
              <span class="read-more">
                {{ messages.readMore }}
              </span>
            </div>
          </a>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped src="./BlogCategories.css"></style>
