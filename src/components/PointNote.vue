<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  text: { type: String, default: '' }
})

const expanded = ref(false)
const overflow = ref(false)
const el = ref(null)

function measure() {
  if (!el.value || expanded.value) return
  overflow.value = el.value.scrollHeight > el.value.clientHeight + 2
}

watch(
  () => props.text,
  () => {
    expanded.value = false
    requestAnimationFrame(measure)
  }
)

onMounted(() => {
  requestAnimationFrame(measure)
  window.addEventListener('resize', measure)
})
onBeforeUnmount(() => window.removeEventListener('resize', measure))

function toggle() {
  expanded.value = !expanded.value
  if (!expanded.value) requestAnimationFrame(measure)
}
</script>

<template>
  <div v-if="text" class="mt-0.5">
    <p
      ref="el"
      class="whitespace-pre-wrap text-xs leading-relaxed text-valmuted"
      :class="expanded ? '' : 'line-clamp-2'"
    >
      {{ text }}
    </p>
    <button
      v-if="overflow || expanded"
      class="mt-1 text-[11px] text-valmuted/80 transition hover:text-valtext"
      @click="toggle"
    >
      {{ expanded ? '收起' : '展开' }}
    </button>
  </div>
</template>
