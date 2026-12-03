<script setup>
import { computed, onMounted, onBeforeUnmount } from 'vue'
import { imageUrl } from '../data'

const props = defineProps({
  map: { type: Object, default: () => ({}) },
  agents: { type: Array, default: () => [] }
})
const emit = defineEmits(['close', 'select'])

// 人数少的图（2/4 人）用两列大卡，3 人或 5 人以上用三列，避免出现孤零零的单卡行
const cols = computed(() => (props.agents.length === 2 || props.agents.length === 4 ? 2 : 3))
const gridStyle = computed(() => ({ gridTemplateColumns: `repeat(${cols.value}, minmax(0, 1fr))` }))

// 角色配色：决斗红、先锋琥珀、控场紫、哨卫青绿，其余走中性灰
const ROLE_COLORS = {
  决斗: '#ff6b70',
  先锋: '#e8a93c',
  控场: '#9e86d6',
  哨卫: '#4fc3a1'
}
function roleColor(role) {
  return ROLE_COLORS[role] || '#8b96a3'
}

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
      <div class="modal-panel w-full max-w-md overflow-hidden rounded-xl border border-white/10 bg-valcard shadow-2xl">
        <!-- 地图氛围头图：封面放大模糊压暗，标题压在图上 -->
        <div class="relative h-[92px] w-full overflow-hidden">
          <img
            v-if="imageUrl(map.coverImage)"
            :src="imageUrl(map.coverImage)"
            alt=""
            aria-hidden="true"
            class="absolute inset-0 h-full w-full object-cover"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-valcard via-valcard/60 to-valcard/10"></div>
          <div class="absolute inset-0 bg-valbg/25"></div>
          <div class="absolute inset-x-0 top-0 h-px bg-white/15"></div>

          <div class="relative flex h-full items-end justify-between px-5 pb-3">
            <div>
              <div class="text-[11px] uppercase tracking-[0.2em] text-valmuted">Select Agent</div>
              <div class="mt-0.5 flex items-baseline gap-2">
                <span class="h-[3px] w-[3px] rounded-full bg-valaccent"></span>
                <span class="text-xl font-bold tracking-wide text-valtext">{{ map.name }}</span>
              </div>
            </div>
            <button
              type="button"
              class="mb-1 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-black/25 text-valmuted backdrop-blur transition hover:border-white/25 hover:text-valtext active:scale-95"
              aria-label="关闭"
              @click="emit('close')"
            >
              <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>

        <div class="px-4 pt-3">
          <div class="mb-2.5 flex items-center justify-between px-1">
            <span class="text-xs tracking-wider text-valmuted">选择英雄</span>
            <span v-if="agents.length" class="rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-valmuted">
              {{ agents.length }} 名特工
            </span>
          </div>

          <div v-if="agents.length" class="grid gap-2.5" :style="gridStyle">
            <button
              v-for="(a, i) in agents"
              :key="a.id"
              type="button"
              class="hero-card group relative aspect-square overflow-hidden rounded-lg bg-valcard2 ring-1 ring-white/5 transition duration-300 ease-out hover:ring-valaccent/40 active:scale-[0.985]"
              :style="{ animationDelay: `${i * 45}ms` }"
              @click="emit('select', a.id)"
            >
              <img
                v-if="imageUrl(a.coverImage)"
                :src="imageUrl(a.coverImage)"
                :alt="a.name"
                class="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.06]"
              />
              <span v-else class="flex h-full w-full items-center justify-center text-2xl font-bold text-valaccent">
                {{ (a.name || '?').slice(0, 1) }}
              </span>

              <!-- 底部渐变，保证名字压在头像上也读得清 -->
              <span class="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-valbg via-valbg/45 to-transparent"></span>

              <span class="absolute inset-x-0 bottom-0 flex flex-col items-start gap-0.5 px-2.5 pb-2 text-left">
                <span class="text-sm font-semibold leading-tight text-valtext drop-shadow">{{ a.name }}</span>
                <span v-if="a.role" class="flex items-center gap-1 text-[10px] leading-tight text-valmuted">
                  <span class="h-1.5 w-1.5 rounded-full" :style="{ backgroundColor: roleColor(a.role) }"></span>
                  {{ a.role }}
                </span>
              </span>
            </button>
          </div>

          <div v-else class="py-10 text-center text-valmuted">
            该地图暂未配置英雄
          </div>

          <div v-if="agents.length" class="hint-text mt-3 text-center text-valmuted">
            点击特工查看该地图点位
          </div>
        </div>
        <div class="h-4"></div>
      </div>
    </div>
  </Teleport>
</template>
