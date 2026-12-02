<script setup>
import { useRouter } from 'vue-router'
import MapGrid from '../components/MapGrid.vue'
import { maps } from '../data'

const router = useRouter()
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
      </p>
    </div>
    <MapGrid :maps="maps" @select="onSelect" />
  </div>
</template>
