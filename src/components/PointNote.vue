<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  text: { type: String, default: '' },
  // plain：图下方普通文字；pill：贴在图片内的浮层胶囊
  variant: { type: String, default: 'plain' }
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

function toggle(e) {
  e.stopPropagation()
  expanded.value = !expanded.value
  if (!expanded.value) requestAnimationFrame(measure)
}
</script>

<template>
  <div
    v-if="text"
    :class="
      variant === 'pill'
        ? 'pointer-events-auto absolute right-1.5 top-1.5 max-w-[72%] rounded-md border border-white/10 bg-[rgba(10,12,16,0.78)] px-1.5 py-0.5 backdrop-blur-sm sm:right-2 sm:top-2 sm:max-w-[min(24rem,78%)] sm:px-2 sm:py-1'
        : 'mt-0.5'
    "
    @click.stop
  >
    <p
      ref="el"
      class="whitespace-pre-wrap leading-snug sm:leading-relaxed"
      :class="[
        variant === 'pill' ? 'text-[10px] text-white/90 sm:text-[11px]' : 'text-xs text-valmuted',
        { 'note-clamp': !expanded }
      ]"
    >
      {{ text }}
    </p>
    <button
      v-if="overflow || expanded"
      class="mt-0.5 text-[11px] transition hover:text-white"
      :class="variant === 'pill' ? 'text-white/60' : 'text-valmuted/80 hover:!text-valtext'"
      @click.stop="toggle"
    >
      {{ expanded ? '收起' : '展开' }}
    </button>
  </div>
</template>
