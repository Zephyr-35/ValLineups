<script setup>
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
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

// ---------- 缩放与平移 ----------
const MIN_SCALE = 1
const MAX_SCALE = 4

const scale = ref(1)
const tx = ref(0)
const ty = ref(0)
const dragging = ref(false)
const stage = ref(null)
const zoomed = computed(() => scale.value > 1.001)
const percent = computed(() => Math.round(scale.value * 100))

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v))
}

function resetView() {
  scale.value = 1
  tx.value = 0
  ty.value = 0
}

// 以屏幕某点为锚点缩放：锚点下的像素保持不动
function zoomAt(target, clientX, clientY) {
  const el = stage.value
  if (!el) return
  const want = clamp(target, MIN_SCALE, MAX_SCALE)
  const rect = el.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  // 当前图像中心在屏幕上的坐标
  const ix = cx + tx.value
  const iy = cy + ty.value
  // 光标相对图像中心、换算到"原图尺度"的偏移
  const ox = (clientX - ix) / scale.value
  const oy = (clientY - iy) / scale.value
  scale.value = want
  if (want <= MIN_SCALE + 0.001) {
    tx.value = 0
    ty.value = 0
    return
  }
  tx.value = clientX - ox * want - cx
  ty.value = clientY - oy * want - cy
}

function onWheel(e) {
  e.preventDefault()
  // 指数缩放，手感比线性均匀
  zoomAt(scale.value * Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY)
}

// 鼠标 / 单指拖拽（仅放大后生效）
let drag = null
let moved = false
let suppressClick = false
function onPointerDown(e) {
  if (!zoomed.value || e.button === 2) return
  dragging.value = true
  moved = false
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: tx.value, ty: ty.value }
  e.currentTarget.setPointerCapture?.(e.pointerId)
}
function onPointerMove(e) {
  if (!dragging.value || !drag || e.pointerId !== drag.id) return
  const dx = e.clientX - drag.x
  const dy = e.clientY - drag.y
  if (Math.abs(dx) + Math.abs(dy) > 4) moved = true
  tx.value = drag.tx + dx
  ty.value = drag.ty + dy
}
function onPointerUp(e) {
  if (!drag || e.pointerId !== drag.id) return
  dragging.value = false
  drag = null
  suppressClick = moved
  e.currentTarget.releasePointerCapture?.(e.pointerId)
}

// 点在图片之外的空白处即关闭（拖拽结束的那一下不算）
function onStageClick(e) {
  if (e.target !== stage.value) return
  if (suppressClick) {
    suppressClick = false
    return
  }
  emit('close')
}

// 双指捏合
let pinch = null
function onTouchStart(e) {
  if (e.touches.length === 2) {
    const [a, b] = e.touches
    pinch = { dist: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), scale: scale.value }
    dragging.value = false
    drag = null
  }
}
function onTouchMove(e) {
  if (e.touches.length === 2 && pinch) {
    e.preventDefault()
    const [a, b] = e.touches
    const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
    zoomAt(pinch.scale * (dist / pinch.dist), (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2)
  }
}
function onTouchEnd() {
  pinch = null
}

function onDblClick(e) {
  zoomAt(zoomed.value ? 1 : 2, e.clientX, e.clientY)
}

// 换图就回到 1x
watch(idx, resetView)

function zoomIn() {
  zoomAt(scale.value * 1.4, window.innerWidth / 2, window.innerHeight / 2)
}
function zoomOut() {
  zoomAt(scale.value / 1.4, window.innerWidth / 2, window.innerHeight / 2)
}

function onKey(e) {
  if (e.key === 'Escape') {
    if (zoomed.value) resetView()
    else emit('close')
  } else if (e.key === 'ArrowRight') next()
  else if (e.key === 'ArrowLeft') prev()
  else if (e.key === '+' || e.key === '=') zoomIn()
  else if (e.key === '-' || e.key === '_') zoomOut()
  else if (e.key === '0') resetView()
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
      class="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[rgba(6,8,12,0.96)] p-4"
      @click.self="emit('close')"
    >
      <button
        class="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-xl text-valtext hover:bg-white/20"
        aria-label="关闭"
        @click="emit('close')"
      >
        ✕
      </button>

      <button
        v-if="images.length > 1"
        class="absolute left-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-2xl text-valtext hover:bg-white/20 sm:left-6"
        aria-label="上一张"
        @click="prev"
      >
        ‹
      </button>

      <div
        ref="stage"
        class="relative flex min-h-0 w-full flex-1 touch-none select-none items-center justify-center overflow-hidden"
        :class="zoomed ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'"
        @click="onStageClick"
        @wheel="onWheel"
        @dblclick="onDblClick"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @touchstart.passive="onTouchStart"
        @touchmove="onTouchMove"
        @touchend="onTouchEnd"
      >
        <img
          v-if="url"
          :src="url"
          :alt="current?.title || ''"
          draggable="false"
          class="max-h-[76vh] max-w-[86vw] rounded-lg object-contain will-change-transform"
          :style="{
            transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
            transition: dragging || pinch ? 'none' : 'transform .14s ease-out'
          }"
        />
      </div>

      <div class="mt-3 flex shrink-0 items-center gap-3 text-sm text-valtext">
        <span class="font-medium">{{ current?.title }}</span>
        <span v-if="images.length > 1" class="text-valmuted">{{ idx + 1 }} / {{ images.length }}</span>
        <span class="text-valmuted">·</span>
        <span class="text-valmuted tabular-nums">{{ percent }}%</span>
        <button
          class="rounded px-1.5 text-valmuted hover:bg-white/10 hover:text-valtext"
          aria-label="缩小"
          @click="zoomOut"
        >
          −
        </button>
        <button
          class="rounded px-1.5 text-valmuted hover:bg-white/10 hover:text-valtext"
          aria-label="放大"
          @click="zoomIn"
        >
          +
        </button>
        <button
          v-if="zoomed"
          class="rounded px-1.5 text-xs text-valmuted hover:bg-white/10 hover:text-valtext"
          @click="resetView"
        >
          复位
        </button>
      </div>

      <p v-if="!zoomed" class="mt-1 text-xs text-valmuted">滚轮缩放 · 拖动查看 · 双击放大</p>

      <button
        v-if="images.length > 1"
        class="absolute right-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-2xl text-valtext hover:bg-white/20 sm:right-6"
        aria-label="下一张"
        @click="next"
      >
        ›
      </button>
    </div>
  </Teleport>
</template>
