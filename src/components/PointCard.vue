<script setup>
import { RouterLink } from 'vue-router'
import { imageUrl } from '../data'

const props = defineProps({
  point: { type: Object, required: true },
  // 从详情浮层关闭回来时，给刚看过的那张卡打一次高亮
  flash: { type: Boolean, default: false }
})

// 区域标签配色：A点红 / B点蓝 / C点绿 / 中路橙 / 其他灰
const AREA_CLASS = {
  A点: 'bg-valaccent',
  B点: 'bg-sky-500',
  C点: 'bg-emerald-500',
  中路: 'bg-amber-500',
  其他: 'bg-slate-500'
}
</script>

<template>
  <RouterLink
    :to="`/${point.mapId}/${point.agentId}/${point.id}`"
    class="group block rounded-lg"
    :class="props.flash ? 'card-flash' : ''"
  >
    <div class="relative aspect-[4/3] overflow-hidden rounded-lg bg-valcard2">
      <img
        v-if="imageUrl(point.effectImage)"
        :src="imageUrl(point.effectImage)"
        :alt="point.name"
        loading="lazy"
        class="h-full w-full object-cover transition duration-300 group-hover:scale-105"
      />
      <div
        v-else
        class="flex h-full w-full flex-col items-center justify-center gap-2 text-valmuted"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
          <circle cx="8.5" cy="8.5" r="1.5"></circle>
          <path d="M21 15l-5-5L5 21"></path>
        </svg>
        <span class="text-xs">暂无效果图</span>
      </div>

      <span
        v-if="point.area"
        class="absolute left-2 top-2 rounded px-2 py-0.5 text-[11px] font-medium text-white"
        :class="AREA_CLASS[point.area] || 'bg-slate-500'"
        >{{ point.area }}</span
      >

      <div
        class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3"
      >
        <div class="text-sm font-semibold leading-tight text-valtext">
          {{ point.name }}
        </div>
        <div v-if="point.skill" class="mt-0.5 text-[11px] text-valmuted">
          {{ point.skill }}
        </div>
      </div>
    </div>
  </RouterLink>
</template>
