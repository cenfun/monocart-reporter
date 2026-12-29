<script setup>
import { useData, withBase } from 'vitepress';

const {
    frontmatter, lang, theme
} = useData();
</script>

<template>
  <footer
    v-if="frontmatter.layout === 'home'"
    class="home-footer"
  >
    <nav :aria-label="lang === 'zh-CN' ? '文档导航' : 'Documentation'">
      <div
        v-for="{ text, items } in theme.sidebar"
        :key="text"
      >
        <h2>{{ text }}</h2>
        <ul>
          <li
            v-for="item in items"
            :key="item.link"
          >
            <a :href="withBase(item.link + '.html')">{{ item.text }}</a>
          </li>
        </ul>
      </div>
    </nav>
    <p>MIT License · Copyright (c) 2021-present cenfun</p>
  </footer>
</template>
