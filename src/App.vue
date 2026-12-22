<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { company, navigation } from './content'

const menu = ref(false)
const route = useRoute()
watch(() => route.fullPath, () => { menu.value = false })
</script>

<template>
  <header class="site-header" @keydown.esc="menu = false">
    <div class="wrap flex items-center justify-between h-full">
      <RouterLink to="/" aria-label="秩方科技首页" @click="menu = false"><img class="brand" src="/logo.svg" alt="秩方科技"></RouterLink>
      <nav id="navigation" :class="{ open: menu }" aria-label="主导航">
        <RouterLink v-for="item in navigation" :key="item.path" :to="item.path" @click="menu = false">{{ item.label }}</RouterLink>
      </nav>
      <button class="menu-toggle md:hidden" aria-controls="navigation" :aria-expanded="menu" :aria-label="menu ? '关闭菜单' : '打开菜单'" @click="menu = !menu">
        <svg width="26" height="26" stroke="currentColor" stroke-width="1.6"><path :d="menu ? 'M4 4L22 22M4 22L22 4' : 'M2 8H24M2 17H24'" /></svg>
      </button>
    </div>
  </header>
  <main :class="{ 'inner-page': route.path!=='/' }" @click="menu = false"><RouterView /></main>
  <footer>
    <div class="wrap py-7 text-xs text-slate-400">© {{ new Date().getFullYear() }} {{ company }} 版权所有</div>
  </footer>
</template>
