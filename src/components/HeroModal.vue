<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
import { imageUrl } from '../data'

const props = defineProps({
  map: { type: Object, default: () => ({}) },
  agents: { type: Array, default: () => [] }
})
const emit = defineEmits(['close', 'select'])

function onKey(e) {
  if (e.key === 'Escape') emit('close')
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  // 锁滚动时补上滚动条宽度的内边距，否则页面会横向跳一下
  const gap = window.innerWidth - document.documentElement.clientWidth
  document.body.style.overflow = 'hidden'
  if (gap > 0) document.body.style.paddingRight = `${gap}px`
  document.body.dataset.modalOpen = '1'
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
  document.body.style.paddingRight = ''
  delete document.body.dataset.modalOpen
})
</script>

<template>
  <Teleport to="body">
    <div
      class="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      @click.self="emit('close')"
    >
      <div class="modal-panel w-full max-w-md rounded-xl bg-valcard p-5 shadow-2xl">
        <div class="mb-4 flex items-start justify-between">
          <div>
            <div class="text-xs tracking-wider text-valmuted">选择英雄</div>
            <div class="text-xl font-bold text-valtext">{{ map.name }}</div>
          </div>
          <button
            type="button"
            class="flex h-8 w-8 items-center justify-center rounded-full text-valmuted hover:bg-white/10 hover:text-valtext"
            aria-label="关闭"
            @click="emit('close')"
          >
            ✕
          </button>
        </div>

        <div v-if="agents.length" class="grid grid-cols-3 gap-3">
          <button
            v-for="a in agents"
            :key="a.id"
            type="button"
            class="group flex flex-col items-center gap-1.5 rounded-lg bg-valcard2 p-3"
            @click="emit('select', a.id)"
          >
            <div
              class="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-valbg text-xl font-bold text-valaccent transition duration-300 ease-out group-hover:scale-110 group-hover:shadow-[0_0_0_1px_rgba(255,70,85,0.28),0_0_20px_-4px_rgba(255,70,85,0.55)]"
            >
              <img
                v-if="imageUrl(a.coverImage)"
                :src="imageUrl(a.coverImage)"
                :alt="a.name"
                class="h-full w-full object-cover"
              />
              <span v-else>{{ (a.name || '?').slice(0, 1) }}</span>
            </div>
            <div class="text-sm font-medium text-valtext">{{ a.name }}</div>
            <div v-if="a.role" class="text-[11px] text-valmuted">{{ a.role }}</div>
          </button>
        </div>

        <div v-else class="py-10 text-center text-valmuted">
          该地图暂未配置英雄
        </div>
      </div>
    </div>
  </Teleport>
</template>
