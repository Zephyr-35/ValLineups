<script setup>
import { RouterLink } from 'vue-router'
import { imageUrl } from '../data'
import { areaRgb } from '../config/areas'

const props = defineProps({
  point: { type: Object, required: true },
  // 从详情浮层关闭回来时，给刚看过的那张卡打一次高亮
  flash: { type: Boolean, default: false }
})

// 卡片左上角的区域角标：深底胶囊 + 区域色小圆点 + 白字。
// 不再用实色块铺一块颜色在图上——图片本身颜色就杂，实色块会显得很吵。
function badgeStyle() {
  return {
    boxShadow: `inset 0 0 0 1px rgba(255,255,255,0.10)`
  }
}
function dotStyle(area) {
  return { background: `rgb(${areaRgb(area)})` }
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
        class="absolute left-1.5 top-1.5 inline-flex items-center gap-1.5 rounded bg-black/50 px-1.5 py-0.5 text-[10px] font-medium text-white/90 backdrop-blur-sm sm:left-2 sm:top-2 sm:px-2 sm:text-[11px]"
        :style="badgeStyle()"
      >
        <span class="h-[5px] w-[5px] shrink-0 rounded-full" :style="dotStyle(point.area)"></span>
        {{ point.area }}
      </span>

      <div
        class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-2 sm:p-3"
      >
        <div class="truncate text-[11px] font-semibold leading-tight text-valtext sm:text-sm">
          {{ point.name }}
        </div>
        <div v-if="point.skill" class="mt-0.5 truncate text-[10px] text-valmuted sm:text-[11px]">
          {{ point.skill }}
        </div>
      </div>
    </div>
  </RouterLink>
</template>
