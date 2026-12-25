import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Part1 from '../views/Part1.vue'
import Part2 from '../views/Part2.vue'
import Part3 from '../views/Part3.vue'
import Part4 from '../views/Part4.vue'
import NotFound from '../views/NotFound.vue'
import Reference from '../views/Reference.vue'
import Starter from '../views/Starter.vue'
import Adopt from '../views/Adopt.vue'
import { parts, tools } from '../data/curriculum.js'
import { pageTitle } from './titles.js'

const partViews = { part1: Part1, part2: Part2, part3: Part3, part4: Part4 }
const toolViews = { reference: Reference, starter: Starter, adopt: Adopt }

const routes = [
  { path: '/', name: 'Home', component: Home },
  ...parts.map((part) => ({ path: part.path, name: part.id, component: partViews[part.id], meta: { part } })),
  ...tools.map((tool) => ({ path: tool.path, name: tool.id, component: toolViews[tool.id], meta: { title: tool.title } })),
  { path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFound, meta: { title: '페이지를 찾을 수 없습니다' } }
]

// Hashes on part pages name topics, not elements: switching topics must not jump the page.
// Everywhere else a hash is a section to scroll to.
export function scrollBehavior(to, from, savedPosition) {
  if (savedPosition) return savedPosition
  if (to.hash && !to.meta?.part) return { el: to.hash, top: 88 }
  if (from && to.path === from.path) return false
  return { top: 0 }
}

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior
})

router.afterEach((to) => {
  document.title = pageTitle(to)
})

export default router
