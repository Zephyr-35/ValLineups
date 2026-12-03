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

// 手机端胶囊是一行极小的「图1 式」标注：先按 6px 排，放不下再降到 5px
function fitPill() {
  if (props.variant !== 'pill' || !el.value) return
  if (!window.matchMedia('(max-width: 639px)').matches) {
    el.value.style.fontSize = ''
    return
  }
  el.value.style.fontSize = '6px'
  requestAnimationFrame(() => {
    if (!el.value) return
    if (el.value.scrollWidth > el.value.clientWidth + 1) el.value.style.fontSize = '5px'
  })
}

function measure() {
  if (props.variant === 'pill') {
    fitPill()
    return
  }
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
        ? 'pointer-events-auto absolute right-1 top-1 max-w-[calc(100%-8px)] rounded-[4px] border border-white/10 bg-[rgba(10,12,16,0.78)] px-1 py-[2px] backdrop-blur-sm sm:right-2 sm:top-2 sm:max-w-[min(24rem,78%)] sm:rounded-md sm:px-2 sm:py-1'
        : 'mt-0.5'
    "
    @click.stop
  >
    <p
      ref="el"
      class="whitespace-pre-wrap leading-snug sm:leading-relaxed"
      :class="[
        variant === 'pill' ? 'pill-text text-white/90' : 'text-xs text-valmuted',
        { 'note-clamp': !expanded }
      ]"
    >
      {{ text }}
    </p>
    <!-- 手机端不给展开入口：一行小字，读不到就看灯箱 -->
    <button
      v-if="overflow || expanded"
      class="mt-0.5 hidden text-[11px] transition hover:text-white sm:inline-block"
      :class="variant === 'pill' ? 'text-white/60' : 'text-valmuted/80 hover:!text-valtext'"
      @click.stop="toggle"
    >
      {{ expanded ? '收起' : '展开' }}
    </button>
  </div>
</template>
