<script setup>
import { imageUrl } from '../data'

defineProps({
  maps: { type: Array, default: () => [] },
  // 仅在首页开启：当前赛季地图右上角显示徽章
  showSeasonBadge: { type: Boolean, default: false }
})
const emit = defineEmits(['select'])
</script>

<template>
  <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
    <button
      v-for="m in maps"
      :key="m.id"
      type="button"
      class="group text-left"
      @click="emit('select', m)"
    >
      <div class="relative aspect-[4/3] overflow-hidden rounded-lg bg-valcard2">
        <img
          v-if="imageUrl(m.coverThumb || m.coverImage)"
          :src="imageUrl(m.coverThumb || m.coverImage)"
          :alt="m.name"
          loading="lazy"
          decoding="async"
          class="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div
          v-else
          class="flex h-full w-full items-center justify-center text-valmuted"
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
        </div>
        <span
          v-if="showSeasonBadge && m.inRotation === true"
          class="absolute right-2 top-2 rounded bg-valaccent px-2 py-0.5 text-[11px] font-medium text-white"
          >当前赛季</span
        >
        <div
          class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3"
        >
          <div class="text-sm font-semibold text-valtext">{{ m.name }}</div>
          <div v-if="m.enName" class="text-[11px] text-valmuted">
            {{ m.enName }}
          </div>
        </div>
      </div>
    </button>
  </div>
</template>
