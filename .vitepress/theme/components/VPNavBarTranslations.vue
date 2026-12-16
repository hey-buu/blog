<script setup lang="ts">
import { useLocaleSwitcher } from '../composables/useLocaleSwitcher'

const {
  locales,
  currentLocale,
  currentLocaleLabel,
  getLocalePath
} = useLocaleSwitcher()
</script>

<template>
  <div class="language-switcher">
    <details class="language-dropdown">
      <summary
        class="language-trigger"
        :aria-label="`Change language. Current language: ${currentLocaleLabel}`"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m5 8 6 6" />
          <path d="m4 14 6-6 2-3" />
          <path d="M2 5h12" />
          <path d="M7 2h1" />
          <path d="M22 22l-5-10-5 10" />
          <path d="M14 18h6" />
        </svg>

        <svg
          class="chevron"
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>

      <div class="language-menu">
        <a
          v-for="locale in locales"
          :key="locale.key"
          :href="getLocalePath(locale.key)"
          class="language-item"
          :class="{ active: currentLocale === locale.key }"
          :aria-current="currentLocale === locale.key ? 'true' : undefined"
        >
          <span>{{ locale.label }}</span>
          <span v-if="currentLocale === locale.key" class="active-badge">
            Selected
          </span>
        </a>
      </div>
    </details>
  </div>
</template>

<style scoped src="./VPNavBarTranslations.css"></style>
