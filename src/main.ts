import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import Home from './views/Home.vue'
import { company, navigation, solutions } from './content'
import './style.css'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/capabilities', component: () => import('./views/Capabilities.vue') },
    { path: '/solutions', component: () => import('./views/Solutions.vue') },
    { path: '/about', component: () => import('./views/About.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash && document.getElementById(to.hash.slice(1)))
      return { el: to.hash, top: document.querySelector('header')?.offsetHeight ?? 0 }
    if (to.path === from.path && to.query.type !== from.query.type) return false
    return { top: 0 }
  },
})

const description = document.querySelector('meta[name="description"]')
const siteDescription = description?.getAttribute('content') ?? ''
router.afterEach((to) => {
  const solution =
    to.path === '/solutions'
      ? (solutions.find((item) => item.id === to.query.type) ?? solutions[0])
      : undefined
  if (description) description.setAttribute('content', solution?.summary ?? siteDescription)
  const label = navigation.find((n) => n.path === to.path)?.label ?? '秩方科技'
  document.title = (solution?.category ?? (to.path === '/' ? '秩方科技' : label)) + ' · ' + company
})

createApp(App).use(router).mount('#app')
