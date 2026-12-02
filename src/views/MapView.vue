<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import MapGrid from '../components/MapGrid.vue'
import HeroModal from '../components/HeroModal.vue'
import { maps, mapById, agentsByMap } from '../data'

const props = defineProps({ mapId: { type: String, required: true } })
const router = useRouter()

const map = computed(() => mapById(props.mapId))
const list = computed(() => agentsByMap(props.mapId))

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
    <MapGrid :maps="maps" @select="onSelect" />

    <HeroModal
      v-if="map"
      :map="map"
      :agents="list"
      @close="onClose"
      @select="onAgent"
    />

    <div
      v-else
      class="rounded-lg bg-valcard p-10 text-center text-valmuted"
    >
      未找到该地图
    </div>
  </div>
</template>
