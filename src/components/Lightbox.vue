<script setup>
import { computed, onMounted, onBeforeUnmount } from 'vue'
import { imageUrl } from '../data'

const props = defineProps({
  // [{ title, src }]
  images: { type: Array, default: () => [] },
  modelValue: { type: Number, default: 0 }
})
const emit = defineEmits(['update:modelValue', 'close'])

const idx = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v)
})
const current = computed(() => props.images[idx.value] || null)
const url = computed(() => (current.value ? imageUrl(current.value.src) : ''))

function next() {
  idx.value = idx.value >= props.images.length - 1 ? 0 : idx.value + 1
}
function prev() {
  idx.value = idx.value <= 0 ? props.images.length - 1 : idx.value - 1
}
function onKey(e) {
  if (e.key === 'Escape') emit('close')
  else if (e.key === 'ArrowRight') next()
  else if (e.key === 'ArrowLeft') prev()
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  document.body.style.overflow = 'hidden'
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
      @click.self="emit('close')"
    >
      <button
        class="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-xl text-valtext hover:bg-white/20"
        aria-label="关闭"
        @click="emit('close')"
      >
        ✕
      </button>

      <button
        v-if="images.length > 1"
        class="absolute left-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-2xl text-valtext hover:bg-white/20 sm:left-6"
        aria-label="上一张"
        @click="prev"
      >
        ‹
      </button>

      <div class="flex max-h-full max-w-5xl flex-col items-center" @click.stop>
        <img
          v-if="url"
          :src="url"
          :alt="current?.title || ''"
          class="max-h-[80vh] max-w-full rounded-lg object-contain"
        />
        <div class="mt-3 text-center text-sm text-valtext">
          <span class="font-medium">{{ current?.title }}</span>
          <span v-if="images.length > 1" class="ml-2 text-valmuted"
            >{{ idx + 1 }} / {{ images.length }}</span
          >
        </div>
      </div>

      <button
        v-if="images.length > 1"
        class="absolute right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-2xl text-valtext hover:bg-white/20 sm:right-6"
        aria-label="下一张"
        @click="next"
      >
        ›
      </button>
    </div>
  </Teleport>
</template>
