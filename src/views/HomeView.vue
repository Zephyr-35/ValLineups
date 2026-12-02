<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import MapGrid from '../components/MapGrid.vue'
import { maps } from '../data'
import { sortMaps } from '../utils/sortMaps'

const router = useRouter()
const sortedMaps = computed(() => sortMaps(maps))
const hasRotation = computed(() => maps.some((m) => m.inRotation === true))

function onSelect(m) {
  router.push(`/${m.id}`)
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
  </div>
</template>
