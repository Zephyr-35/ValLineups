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
        ? 'pointer-events-auto absolute right-2 top-2 max-w-[min(24rem,78%)] rounded-md border border-white/10 bg-[rgba(8,10,14,0.62)] px-2 py-1 backdrop-blur-sm'
        : 'mt-0.5'
    "
    @click.stop
  >
    <p
      ref="el"
      class="whitespace-pre-wrap leading-relaxed"
      :class="
        variant === 'pill'
          ? 'text-[11px] text-white/90'
          : 'text-xs text-valmuted'
      "
      :style="expanded ? '' : 'display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden'"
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
