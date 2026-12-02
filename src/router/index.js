import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import MapView from '../views/MapView.vue'
import PointListView from '../views/PointListView.vue'
import PointDetailView from '../views/PointDetailView.vue'

// 用 hash 模式，避免 GitHub Pages 子路径下刷新 404。
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/:mapId', name: 'map', component: MapView, props: true },
    { path: '/:mapId/:agentId', name: 'points', component: PointListView, props: true },
    { path: '/:mapId/:agentId/:pointId', name: 'point', component: PointDetailView, props: true }
  ],
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router
