import { createRouter, createWebHashHistory } from 'vue-router'
import BrowseView from '../views/BrowseView.vue'
import PointListView from '../views/PointListView.vue'
import PointDetailView from '../views/PointDetailView.vue'

// 用 hash 模式，避免 GitHub Pages 子路径下刷新 404。
// '/' 与 '/:mapId' 故意指向同一个 BrowseView：路由变化时组件实例被复用，
// 地图网格不会被卸载重建，点击地图只是叠加英雄弹窗，背景保持静止。
// 点位详情是 points 的子路由：列表页保持挂载，详情以浮层叠在上面，
// 关掉浮层就回到同一张列表，滚动位置和已加载的卡片都不会丢。
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: BrowseView, props: true },
    { path: '/:mapId', name: 'map', component: BrowseView, props: true },
    {
      path: '/:mapId/:agentId',
      name: 'points',
      component: PointListView,
      props: true,
      children: [
        { path: ':pointId', name: 'point', component: PointDetailView, props: true }
      ]
    }
  ],
  scrollBehavior(to, from, savedPosition) {
    // 打开浮层、关闭浮层都不动底页滚动，列表位置才能原样保留
    if (to.name === 'point') return false
    if (from.name === 'point' && to.name === 'points') return false
    // 首页 ↔ 地图页之间不重置滚动，避免点开弹窗时画面跳动
    const browsing = (r) => r.name === 'home' || r.name === 'map'
    if (browsing(to) && browsing(from)) return {}
    if (savedPosition) return savedPosition
    return { top: 0 }
  }
})

export default router