<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import PointCard from '../components/PointCard.vue'
import { mapById, agentById, pointsByMapAgent } from '../data'

const props = defineProps({
  mapId: { type: String, required: true },
  agentId: { type: String, required: true }
})

const map = computed(() => mapById(props.mapId))
const agent = computed(() => agentById(props.agentId))
const list = computed(() => pointsByMapAgent(props.mapId, props.agentId))
</script>

<template>
  <div>
    <nav class="mb-5 flex flex-wrap items-center gap-2 text-sm text-valmuted">
      <RouterLink to="/" class="hover:text-valtext">首页</RouterLink>
      <span>›</span>
      <RouterLink :to="`/${mapId}`" class="hover:text-valtext">{{
        map?.name
      }}</RouterLink>
      <span>›</span>
      <span class="text-valtext">{{ agent?.name }}</span>
    </nav>

    <div class="mb-5">
      <h1 class="text-xl font-bold text-valtext">
        {{ agent?.name }}
        <span v-if="agent?.role" class="text-sm font-normal text-valmuted"
          >· {{ agent.role }}</span
        >
        <span class="ml-2 text-sm font-normal text-valmuted"
          >· {{ map?.name }}</span
        >
      </h1>
      <p class="mt-1 text-sm text-valmuted">{{ list.length }} 个点位</p>
    </div>

    <div
      v-if="list.length"
      class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
    >
      <PointCard v-for="p in list" :key="p.id" :point="p" />
    </div>

    <div
      v-else
      class="rounded-lg bg-valcard p-10 text-center text-valmuted"
    >
      该英雄在这张地图暂无点位
    </div>
  </div>
</template>
