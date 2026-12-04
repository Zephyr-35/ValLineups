<script setup>
import { computed } from 'vue'
import { imageUrl } from '../data'

const props = defineProps({
  src: { type: String, default: '' },
  alt: { type: String, default: '' },
  // Tailwind aspect class, e.g. 'aspect-video' / 'aspect-square' / 'aspect-[4/3]'
  aspect: { type: String, default: 'aspect-video' },
  // cover 铺满裁切；contain 完整显示（用于用户自带的细节截图，避免被裁掉）
  fit: { type: String, default: 'cover' },
  clickable: { type: Boolean, default: false },
  placeholderText: { type: String, default: '暂无图片' }
})
const emit = defineEmits(['click'])
const url = computed(() => imageUrl(props.src))
const imgClass = computed(() =>
  props.fit === 'contain'
    ? 'h-full w-full object-contain'
    : 'h-full w-full object-cover transition duration-300 group-hover:scale-105'
)
</script>

<template>
  <div
    class="group relative overflow-hidden rounded-lg bg-valcard2"
    :class="[aspect, clickable ? 'cursor-zoom-in' : '']"
    @click="clickable && emit('click')"
  >
    <img
      v-if="url"
      :src="url"
      :alt="alt"
      loading="lazy"
      :class="imgClass"
    />
    <div
      v-else
      class="flex h-full w-full flex-col items-center justify-center gap-2 text-valmuted"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="34"
        height="34"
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
      <span class="text-xs">{{ placeholderText }}</span>
    </div>
  </div>
</template>
