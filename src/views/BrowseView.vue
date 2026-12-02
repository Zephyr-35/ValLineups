<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import MapGrid from '../components/MapGrid.vue'
import HeroModal from '../components/HeroModal.vue'
import { maps, mapById, agentsByMap } from '../data'
import { sortMaps } from '../utils/sortMaps'

// '/' 与 '/:mapId' 共用这一个组件：
// 路由切换时 Vue 复用同一个实例，网格不会被卸载重建，图片也不会重新加载，
// 点地图只是“在静止的网格上叠一层英雄弹窗”。
const props = defineProps({ mapId: { type: String, default: null } })
const router = useRouter()

const sortedMaps = computed(() => sortMaps(maps))
const hasRotation = computed(() => maps.some((m) => m.inRotation === true))
const map = computed(() => (props.mapId ? mapById(props.mapId) : null))
const list = computed(() => (props.mapId ? agentsByMap(props.mapId) : []))

function onSelect(m) {
  router.push(`/${m.id}`)
}
function onAgent(agentId) {
  router.push(`/${props.mapId}/${agentId}`)
}
function onClose() {
  router.push('/')
}
</script>

<template>
  <div>
    <div class="mb-6">
      <h1 class="text-xl font-bold text-valtext">选择地图</h1>
      <p class="mt-1 text-sm text-valmuted">
        共 {{ maps.length }} 张地图，点击地图后选择英雄查看点位
        <span v-if="hasRotation" class="ml-1">· 当前赛季地图已置顶</span>
      </p>
    </div>

    <MapGrid :maps="sortedMaps" show-season-badge @select="onSelect" />

    <HeroModal
      v-if="map"
      :map="map"
      :agents="list"
      @close="onClose"
      @select="onAgent"
    />

    <div
      v-else-if="mapId"
      class="mt-6 rounded-lg bg-valcard p-10 text-center text-valmuted"
    >
      未找到该地图
    </div>
  </div>
</template>
